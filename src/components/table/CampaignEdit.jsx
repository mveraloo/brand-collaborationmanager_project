// src/components/CampaignEdit.jsx
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function CampaignEdit({ campaignId, onClose, onSuccess }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Campaign form data
  const [formData, setFormData] = useState({
    name: '',
    collaboration_type: '',
    application_link: '',
    deadline_date: '',
    notes: '',
    status: 'pending'
  });
  
  // Brands and Sources for dropdowns
  const [brands, setBrands] = useState([]);
  const [sources, setSources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedSource, setSelectedSource] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  
  // Content Requirements
  const [contentRequirements, setContentRequirements] = useState([]);
  const [newRequirement, setNewRequirement] = useState({
    content_type: '',
    platform: 'instagram',
    requirements: '',
    status: 'not_started'
  });
  
  // Product info
  const [product, setProduct] = useState({
    status: 'not_received',
    received_date: ''
  });
  
  // Compensation info
  const [compensation, setCompensation] = useState({
    compensation_type: '',
    amount: '',
    status: 'pending'
  });

  useEffect(() => {
    if (campaignId) {
      loadAllData();
    }
  }, [campaignId]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const userId = (await supabase.auth.getUser()).data.user.id;
      
      // Load campaign
      const { data: campaignData, error: campaignError } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', campaignId)
        .single();

      if (campaignError) throw campaignError;

      // Set form data
      setFormData({
        name: campaignData.name || '',
        collaboration_type: campaignData.collaboration_type || '',
        application_link: campaignData.application_link || '',
        deadline_date: campaignData.deadline_date || '',
        notes: campaignData.notes || '',
        status: campaignData.status || 'pending'
      });
      
      setSelectedBrand(campaignData.brand_id || '');
      setSelectedSource(campaignData.source_id || '');

      // Load all brands
      const { data: brandsData } = await supabase
        .from('brands')
        .select('id, name')
        .eq('user_id', userId)
        .order('name');
      
      setBrands(brandsData || []);

      // Load all sources
      const { data: sourcesData } = await supabase
        .from('sources')
        .select('id, name')
        .eq('user_id', userId)
        .order('name');
      
      setSources(sourcesData || []);

      // Load all categories
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('id, name')
        .eq('user_id', userId)
        .order('name');
      
      setCategories(categoriesData || []);

      // Load selected categories for this campaign
      const { data: campaignCategories } = await supabase
        .from('campaign_categories')
        .select('category_id')
        .eq('campaign_id', campaignId);
      
      setSelectedCategories(campaignCategories?.map(cc => cc.category_id) || []);

      // Load product info
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('campaign_id', campaignId)
        .single();
      
      if (productData) {
        setProduct({
          status: productData.status || 'not_received',
          received_date: productData.received_date || ''
        });
      }

      // Load compensation info
      const { data: compensationData } = await supabase
        .from('compensations')
        .select('*')
        .eq('campaign_id', campaignId)
        .single();
      
      if (compensationData) {
        setCompensation({
          compensation_type: compensationData.compensation_type || '',
          amount: compensationData.amount || '',
          status: compensationData.status || 'pending'
        });
      }

      // Load content requirements
      const { data: requirementsData } = await supabase
        .from('content_requirements')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false });
      
      setContentRequirements(requirementsData || []);

    } catch (error) {
      console.error('Error loading campaign data:', error);
      alert('Error loading campaign data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCampaign = async () => {
    setSaving(true);
    try {
      const userId = (await supabase.auth.getUser()).data.user.id;
      
      // 1. Update campaign
      const { error: campaignError } = await supabase
        .from('campaigns')
        .update({
          name: formData.name,
          brand_id: selectedBrand || null,
          source_id: selectedSource || null,
          collaboration_type: formData.collaboration_type,
          application_link: formData.application_link,
          deadline_date: formData.deadline_date || null,
          notes: formData.notes,
          status: formData.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', campaignId);

      if (campaignError) throw campaignError;

      // 2. Update campaign categories
      // First delete existing
      await supabase
        .from('campaign_categories')
        .delete()
        .eq('campaign_id', campaignId);

      // Then add new ones
      if (selectedCategories.length > 0) {
        const categoriesToInsert = selectedCategories.map(catId => ({
          campaign_id: campaignId,
          category_id: catId
        }));
        
        const { error: categoriesError } = await supabase
          .from('campaign_categories')
          .insert(categoriesToInsert);

        if (categoriesError) throw categoriesError;
      }

      // 3. Update product
      const { error: productError } = await supabase
        .from('products')
        .upsert({
          campaign_id: campaignId,
          user_id: userId,
          status: product.status,
          received_date: product.status === 'received' ? (product.received_date || new Date().toISOString().split('T')[0]) : null,
          updated_at: new Date().toISOString()
        });

      if (productError) throw productError;

      // 4. Update compensation if it's a paid campaign
      if (compensation.amount || compensation.compensation_type) {
        const { error: compensationError } = await supabase
          .from('compensations')
          .upsert({
            campaign_id: campaignId,
            user_id: userId,
            compensation_type: compensation.compensation_type,
            amount: compensation.amount ? parseFloat(compensation.amount) : null,
            status: compensation.status,
            received_date: compensation.status === 'completed' ? new Date().toISOString().split('T')[0] : null,
            updated_at: new Date().toISOString()
          });

        if (compensationError) throw compensationError;
      }

      onSuccess?.();
      alert('Campaign updated successfully!');
      onClose();
    } catch (error) {
      console.error('Error saving campaign:', error);
      alert('Error saving campaign: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddRequirement = async () => {
    if (!newRequirement.content_type.trim()) {
      alert('Please enter a content type');
      return;
    }

    try {
      const userId = (await supabase.auth.getUser()).data.user.id;
      
      const { error } = await supabase
        .from('content_requirements')
        .insert([{
          user_id: userId,
          campaign_id: campaignId,
          content_type: newRequirement.content_type,
          platform: newRequirement.platform,
          status: newRequirement.status,
          requirements: newRequirement.requirements,
          start_date: new Date().toISOString().split('T')[0]
        }]);

      if (error) throw error;

      // Refresh requirements list
      const { data } = await supabase
        .from('content_requirements')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false });

      setContentRequirements(data || []);
      
      // Clear form
      setNewRequirement({
        content_type: '',
        platform: 'instagram',
        requirements: '',
        status: 'not_started'
      });
      
      alert('Content requirement added!');
    } catch (error) {
      console.error('Error adding requirement:', error);
      alert('Error adding requirement: ' + error.message);
    }
  };

  const handleUpdateRequirement = async (reqId, updates) => {
    try {
      const { error } = await supabase
        .from('content_requirements')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', reqId);

      if (error) throw error;

      loadAllData();
    } catch (error) {
      console.error('Error updating requirement:', error);
    }
  };

  const handleDeleteRequirement = async (reqId) => {
    if (!confirm('Delete this content requirement?')) return;
    
    try {
      const { error } = await supabase
        .from('content_requirements')
        .delete()
        .eq('id', reqId);

      if (error) throw error;

      setContentRequirements(prev => prev.filter(req => req.id !== reqId));
    } catch (error) {
      console.error('Error deleting requirement:', error);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading campaign data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Edit Campaign</h2>
              <p className="text-gray-600">Update campaign details and requirements</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Basic Info Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Campaign Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                  placeholder="Enter campaign name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="approved">✅ Approved</option>
                  <option value="declined">❌ Declined</option>
                  <option value="completed">🏁 Completed</option>
                  <option value="cancelled">🚫 Cancelled</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brand
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5"
                >
                  <option value="">Select a brand</option>
                  {brands.map(brand => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Source
                </label>
                <select
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                  className="w-full border rounded-lg px-4 py-2.5"
                >
                  <option value="">Select a source</option>
                  {sources.map(source => (
                    <option key={source.id} value={source.id}>
                      {source.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Collaboration Type
                </label>
                <input
                  type="text"
                  value={formData.collaboration_type}
                  onChange={(e) => setFormData({...formData, collaboration_type: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                  placeholder="e.g., Gifted, Paid, Affiliate"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deadline Date
                </label>
                <input
                  type="date"
                  value={formData.deadline_date}
                  onChange={(e) => setFormData({...formData, deadline_date: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Application Link
                </label>
                <input
                  type="url"
                  value={formData.application_link}
                  onChange={(e) => setFormData({...formData, application_link: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                  placeholder="https://..."
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                  rows="3"
                  placeholder="Add any notes about this campaign..."
                />
              </div>
            </div>
          </div>

          {/* Categories Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">🏷️ Categories</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    if (selectedCategories.includes(category.id)) {
                      setSelectedCategories(prev => prev.filter(id => id !== category.id));
                    } else {
                      setSelectedCategories(prev => [...prev, category.id]);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg transition ${
                    selectedCategories.includes(category.id)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Status Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📦 Product Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Status
                </label>
                <select
                  value={product.status}
                  onChange={(e) => setProduct({...product, status: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                >
                  <option value="not_received">⏳ Not Received</option>
                  <option value="received">✅ Received</option>
                  <option value="cancelled">❌ Cancelled</option>
                </select>
              </div>
              
              {product.status === 'received' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Received Date
                  </label>
                  <input
                    type="date"
                    value={product.received_date}
                    onChange={(e) => setProduct({...product, received_date: e.target.value})}
                    className="w-full border rounded-lg px-4 py-2.5"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Compensation Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">💰 Compensation</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Type
                </label>
                <input
                  type="text"
                  value={compensation.compensation_type}
                  onChange={(e) => setCompensation({...compensation, compensation_type: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                  placeholder="e.g., Bank Transfer, PayPal"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  value={compensation.amount}
                  onChange={(e) => setCompensation({...compensation, amount: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                  placeholder="0.00"
                  step="0.01"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Status
                </label>
                <select
                  value={compensation.status}
                  onChange={(e) => setCompensation({...compensation, status: e.target.value})}
                  className="w-full border rounded-lg px-4 py-2.5"
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="completed">✅ Completed</option>
                  <option value="cancelled">❌ Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* CONTENT REQUIREMENTS SECTION - THE MAIN FOCUS */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">🎬 Content Requirements</h3>
            
            {/* Add New Requirement Form */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <h4 className="font-medium text-gray-800 mb-3">➕ Add New Content Requirement</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Content Type *
                  </label>
                  <input
                    type="text"
                    value={newRequirement.content_type}
                    onChange={(e) => setNewRequirement({...newRequirement, content_type: e.target.value})}
                    className="w-full border rounded-lg px-4 py-2"
                    placeholder="e.g., Reel, Photo, Video, Story"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Platform
                  </label>
                  <select
                    value={newRequirement.platform}
                    onChange={(e) => setNewRequirement({...newRequirement, platform: e.target.value})}
                    className="w-full border rounded-lg px-4 py-2"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="youtube">YouTube</option>
                    <option value="twitter">Twitter</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Requirements / Details
                  </label>
                  <textarea
                    value={newRequirement.requirements}
                    onChange={(e) => setNewRequirement({...newRequirement, requirements: e.target.value})}
                    className="w-full border rounded-lg px-4 py-2"
                    rows="3"
                    placeholder="Specific requirements, deliverables, notes..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={newRequirement.status}
                    onChange={(e) => setNewRequirement({...newRequirement, status: e.target.value})}
                    className="w-full border rounded-lg px-4 py-2"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <button
                onClick={handleAddRequirement}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-lg font-medium"
              >
                Add Content Requirement
              </button>
            </div>

            {/* Requirements List */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Existing Requirements ({contentRequirements.length})</h4>
              
              {contentRequirements.length > 0 ? (
                contentRequirements.map(req => (
                  <div key={req.id} className="border rounded-lg p-4 bg-white">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{req.content_type}</span>
                          <span className="text-sm bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {req.platform}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{req.requirements || 'No specific requirements'}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <select
                          value={req.status}
                          onChange={(e) => handleUpdateRequirement(req.id, { status: e.target.value })}
                          className="text-sm border rounded px-2 py-1"
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={() => handleDeleteRequirement(req.id)}
                          className="text-red-500 hover:text-red-700 text-lg"
                          title="Delete requirement"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Created: {new Date(req.created_at).toLocaleDateString()}</span>
                      {req.completed_date && (
                        <span className="text-green-600">
                          Completed: {new Date(req.completed_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <div className="text-3xl mb-2">📝</div>
                  <p>No content requirements yet</p>
                  <p className="text-sm">Add your first requirement above</p>
                </div>
              )}
            </div>
          </div>

          {/* Save Button */}
          <div className="sticky bottom-0 bg-white border-t pt-6">
            <div className="flex justify-end gap-4">
              <button
                onClick={onClose}
                className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCampaign}
                disabled={saving}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save All Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}