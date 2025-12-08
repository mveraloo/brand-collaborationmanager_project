// src/components/ProductTracker.jsx
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function ProductTracker({ campaignId, onUpdate }) {
  const [status, setStatus] = useState('not_received');
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [productData, setProductData] = useState(null);
  const [campaignInfo, setCampaignInfo] = useState(null);

  useEffect(() => {
    loadCampaignInfo();
    loadProductStatus();
  }, [campaignId]);

  // Load campaign name and brand name
  const loadCampaignInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select(`
          name,
          brands(name)
        `)
        .eq('id', campaignId)
        .single();

      if (error) throw error;
      
      setCampaignInfo({
        campaignName: data.name,
        brandName: data.brands?.name || 'Unknown Brand'
      });
    } catch (error) {
      console.error('Error loading campaign info:', error);
    }
  };

  const loadProductStatus = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('campaign_id', campaignId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading product status:', error);
      }

      if (data) {
        setProductData(data);
        setStatus(data.status || 'not_received');
        
        // Hide if received or cancelled
        if (data.status === 'received' || data.status === 'cancelled') {
          setIsVisible(false);
        }
      }
    } catch (error) {
      console.error('Error loading product status:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('products')
        .upsert({
          id: productData?.id,
          campaign_id: campaignId,
          user_id: (await supabase.auth.getUser()).data.user.id,
          status,
          received_date: status === 'received' ? new Date().toISOString().split('T')[0] : null,
          canceled_date: status === 'cancelled' ? new Date().toISOString().split('T')[0] : null,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      
      // Hide if received or cancelled
      if (status === 'received' || status === 'cancelled') {
        setIsVisible(false);
      }
      
      onUpdate?.();
    } catch (error) {
      console.error('Error saving product receipt:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible || !campaignInfo) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border hover:shadow-md transition">
      {/* Campaign Info */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-bold text-gray-800">
                {campaignInfo.campaignName}
            </p>
        </div>
      </div>
      
      {/* Status Selector */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Product Status:
        </label>
        <select 
          value={status} 
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border rounded-lg px-4 py-2.5 text-sm"
        >
          <option value="not_received">⏳ Not Received</option>
          <option value="received">✅ Received</option>
          <option value="cancelled">❌ Cancelled</option>
        </select>

        <button
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium py-2.5 rounded-lg transition"
        >
          {loading ? 'Saving...' : 'Update Product Status'}
        </button>
      </div>
    </div>
  );
}