// src/components/CampaignRequirements.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

export default function CampaignRequirements({ campaignId, campaignName }) {
  const [requirements, setRequirements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (campaignId) {
      loadRequirements()
    }
  }, [campaignId])

  const loadRequirements = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('content_requirements')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRequirements(data || [])
    } catch (error) {
      console.error('Error loading requirements:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (reqId, newStatus) => {
    try {
      const { error } = await supabase
        .from('content_requirements')
        .update({ 
          status: newStatus,
          completed_date: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : null
        })
        .eq('id', reqId)

      if (error) throw error
      loadRequirements()
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-sm text-gray-600">Loading requirements...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium text-gray-800 mb-1">Content Requirements</h4>
        <p className="text-sm text-gray-600 mb-3">Campaign: {campaignName}</p>
      </div>
      
      {/* Requirements list */}
      <div className="space-y-3">
        {requirements.length > 0 ? (
          requirements.map(req => (
            <div key={req.id} className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-gray-800">{req.content_type}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {req.platform}
                    </span>
                  </div>
                  {req.requirements && (
                    <p className="text-sm text-gray-600 mb-3">{req.requirements}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    {req.start_date && (
                      <span>Start: {new Date(req.start_date).toLocaleDateString()}</span>
                    )}
                    {req.completed_date && (
                      <span>Completed: {new Date(req.completed_date).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <select
                  value={req.status}
                  onChange={(e) => handleUpdateStatus(req.id, e.target.value)}
                  className={`text-xs font-medium rounded-lg px-3 py-1.5 focus:ring-2 focus:outline-none transition cursor-pointer border ${
                    req.status === 'completed' ? 'bg-green-100 text-green-800 border-green-300 focus:ring-green-500' :
                    req.status === 'in_progress' ? 'bg-blue-100 text-blue-800 border-blue-300 focus:ring-blue-500' :
                    'bg-gray-100 text-gray-800 border-gray-300 focus:ring-gray-500'
                  }`}
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <div className="text-3xl mb-2">📝</div>
            <p className="text-gray-600">No content requirements</p>
            <p className="text-sm text-gray-500 mt-1">
              Requirements will appear here when added to the campaign
            </p>
          </div>
        )}
      </div>
    </div>
  )
}