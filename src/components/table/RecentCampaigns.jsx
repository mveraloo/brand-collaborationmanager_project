// src/components/RecentCampaigns.jsx
import { useState } from 'react'
import CampaignView from './CampaignView'
import CampaignEdit from './CampaignEdit' // This is your new CampaignEditModal component

export default function RecentCampaigns({ 
  campaigns, 
  loading, 
  onStatusChange, 
  onNewCampaign,
  onViewAll
}) {
  const [showCampaignView, setShowCampaignView] = useState(false)
  const [showCampaignEdit, setShowCampaignEdit] = useState(false)
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)

  const handleViewCampaign = (campaignId) => {
    setSelectedCampaignId(campaignId)
    setShowCampaignView(true)
  }

  const handleEditCampaign = (campaignId) => {
    setSelectedCampaignId(campaignId)
    setShowCampaignEdit(true) 
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Recent Campaigns</h2>
            <p className="text-gray-600">Manage your campaigns</p>
          </div>
          <div className="flex gap-3">
            {campaigns.length > 5 && (
              <button
                onClick={onViewAll}
                className="px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                View All ({campaigns.length})
              </button>
            )}
            <button
              onClick={onNewCampaign}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition flex items-center gap-2"
            >
              <span className="text-lg">+</span>
              New Campaign
            </button>
          </div>
        </div>

        {campaigns.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-xl font-medium text-gray-700 mb-2">No campaigns yet</h3>
            <p className="text-gray-600 mb-6">Start by creating your first brand collaboration</p>
            <button
              onClick={onNewCampaign}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition"
            >
              Create First Campaign
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Collaboration Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Application Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {campaigns.slice(0, 5).map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{campaign.name || 'Unnamed Campaign'}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {campaign.notes || 'No description'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {campaign.collaboration_type || 'No type'}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={campaign.status || 'pending'}
                        onChange={(e) => onStatusChange(campaign.id, e.target.value)}
                        className={`text-xs font-semibold rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-opacity-50 focus:outline-none transition cursor-pointer ${
                          campaign.status === 'approved' ? 'bg-green-100 text-green-800 border border-green-300 focus:ring-green-500 hover:bg-green-200' :
                          campaign.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-300 focus:ring-yellow-500 hover:bg-yellow-200' :
                          campaign.status === 'declined' ? 'bg-red-100 text-red-800 border border-red-300 focus:ring-red-500 hover:bg-red-200' :
                          campaign.status === 'completed' ? 'bg-gray-100 text-gray-800 border border-gray-300 focus:ring-gray-500 hover:bg-gray-200' :
                          campaign.status === 'cancelled' ? 'bg-gray-100 text-gray-800 border border-gray-300 focus:ring-gray-500 hover:bg-gray-200' :
                          'bg-gray-100 text-gray-800 border border-gray-300'
                        }`}
                        disabled={loading}
                      >
                        <option value="pending">⏳ Pending</option>
                        <option value="approved">✅ Approved</option>
                        <option value="declined">❌ Declined</option>
                        <option value="completed">🏁 Completed</option>
                        <option value="cancelled">🚫 Cancelled</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {campaign.deadline_date ? new Date(campaign.deadline_date).toLocaleDateString() : 'No deadline'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button 
                        onClick={() => handleEditCampaign(campaign.id)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleViewCampaign(campaign.id)}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Campaign View Modal */}
      {showCampaignView && (
        <CampaignView
          campaignId={selectedCampaignId}
          onClose={() => {
            setShowCampaignView(false)
            setSelectedCampaignId(null)
          }}
          onSuccess={() => {
            setShowCampaignView(false)
            setSelectedCampaignId(null)
            // Refresh data if needed
          }}
        />
      )}

      {/* Campaign Edit Modal */}
      {showCampaignEdit && (
        <CampaignEdit
          campaignId={selectedCampaignId}
          onClose={() => {
            setShowCampaignEdit(false)
            setSelectedCampaignId(null)
          }}
          onSuccess={() => {
            setShowCampaignEdit(false)
            setSelectedCampaignId(null)
            // Refresh campaigns data
            if (typeof onStatusChange === 'function') {
              // This will trigger a refresh in DashboardPage
              onStatusChange(selectedCampaignId, 'refresh');
            }
          }}
        />
      )}
    </>
  )
}