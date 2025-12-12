// src/pages/DashboardPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import CampaignForm from '../components/CampaignForm'
import QuickStats from '../components/QuickStats'
import RecentCampaigns from '../components/table/RecentCampaigns'
import CampaignCalendar from '../components/calendar/CampaignCalendar'
import ProductTrackingBox from '../components/tracking/ProductTrackingBox'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCampaignForm, setShowCampaignForm] = useState(false)
  const [selectedCampaignForView, setSelectedCampaignForView] = useState(null);
  const [selectedCampaignForEdit, setSelectedCampaignForEdit] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    completed: 0,
    thisWeek: 0,
    overdue: 0
  })

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        navigate('/login')
      } else {
        setUser(user)
        await loadCampaigns(user.id)
      }
    }
    loadData()
  }, [navigate])

  const loadCampaigns = async (userId) => {
    setLoading(true)
    
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error

      setCampaigns(data || [])
      calculateStats(data || [])
    } catch (error) {
      console.error('Error loading campaigns:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (campaigns) => {
    const today = new Date()
    const oneWeekFromNow = new Date()
    oneWeekFromNow.setDate(today.getDate() + 7)

    const stats = {
      total: campaigns.length,
      pending: campaigns.filter(c => c.status === 'pending').length,
      approved: campaigns.filter(c => c.status === 'approved').length,
      completed: campaigns.filter(c => c.status === 'completed').length,
      thisWeek: campaigns.filter(c => {
        if (!c.deadline_date) return false
        const deadline = new Date(c.deadline_date)
        return deadline >= today && deadline <= oneWeekFromNow
      }).length,
      overdue: campaigns.filter(c => {
        if (!c.deadline_date) return false
        return new Date(c.deadline_date) < today && c.status !== 'completed'
      }).length
    }

    setStats(stats)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const handleViewAllCampaigns = () => {
    console.log('View all campaigns')
  }

  const handleStatusChange = async (campaignId, newStatus) => {
    try {
      setLoading(true)
      
      const currentDate = new Date().toISOString().split('T')[0]
      const updateData = {
        status: newStatus,
        updated_at: new Date().toISOString()
      }
      
      switch(newStatus) {
        case 'approved':
          updateData.approval_date = currentDate
          break
        case 'declined':
          updateData.declined_date = currentDate
          break
        case 'completed':
          updateData.completed_date = currentDate
          break
        case 'cancelled':
          updateData.cancelled_date = currentDate
          break
      }
      
      const { error } = await supabase
        .from('campaigns')
        .update(updateData)
        .eq('id', campaignId)
        .eq('user_id', user.id)

      if (error) throw errorz

      await loadCampaigns(user.id)
      
    } catch (error) {
      console.error('Error updating campaign status:', error)
      alert('Error updating status: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const loadProductStatus = async () => {
    if (!user) return;
    
    try {
      const { data: approvedCampaigns } = await supabase
        .from('campaigns')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'approved');

      if (approvedCampaigns && approvedCampaigns.length > 0) {
        const campaignIds = approvedCampaigns.map(c => c.id);
        
        const { data: productReceipts } = await supabase
          .from('products') // Changed from product_receipts to products
          .select('*')
          .in('campaign_id', campaignIds);

        console.log('Product status:', productReceipts);
      }
    } catch (error) {
      console.error('Error loading product status:', error);
    }
  };

  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">BrandCollab Dashboard</h1>
              <p className="text-gray-600 text-sm">Manage your brand collaborations</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{user.email}</p>
                <p className="text-xs text-gray-500">{campaigns.length} campaigns</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-gradient-to-br from-red-500 to-red-600 text-white rounded-lg hover:opacity-90 transition shadow-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4">
        {/* Quick Stats */}
        <QuickStats stats={stats} />
        
        {/* Campaign Calendar with margin bottom */}
        <div className="mb-8">
          <CampaignCalendar
            campaigns={campaigns}
            onCampaignClick={(campaignId) => {
              setSelectedCampaignForView(campaignId);
            }}
          />
        </div>

        {/* Product Tracking Box with margin bottom */}
        <div className="mb-8">
          <ProductTrackingBox
            campaigns={campaigns}
            onUpdate={loadProductStatus}
          />
        </div>

        {/* Recent Campaigns Component */}
        <RecentCampaigns
          campaigns={campaigns}
          loading={loading}
          onStatusChange={handleStatusChange}
          onNewCampaign={() => setShowCampaignForm(true)}
          onViewAll={handleViewAllCampaigns}
        />
      </main>

      {/* Modals */}
      {showCampaignForm && (
        <CampaignForm
          onClose={() => setShowCampaignForm(false)}
          onSuccess={() => {
            setShowCampaignForm(false)
            loadCampaigns(user.id)
          }}
        />
      )}
    </div>
  )
}