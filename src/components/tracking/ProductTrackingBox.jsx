// src/components/ProductTrackingSection.jsx
import ProductTracker from './ProductTracker'

export default function ProductTrackingSection({ 
  campaigns, 
  onUpdate,
  showViewAll = true 
}) {
  // Filter approved campaigns
  const approvedCampaigns = campaigns.filter(campaign => campaign.status === 'approved')
  
  return (
    <div className="mb-8">
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">📦 Product Tracking</h2>
            <p className="text-gray-600">Track product shipments for approved campaigns</p>
          </div>
          <div className="text-sm text-gray-500">
            {approvedCampaigns.length} approved {approvedCampaigns.length === 1 ? 'campaign' : 'campaigns'}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {approvedCampaigns.slice(0, 6).map(campaign => (
            <ProductTracker 
              key={campaign.id}
              campaignId={campaign.id}
              campaignName={campaign.name}
              brandName={campaign.brand_name}
              onUpdate={onUpdate}
            />
          ))}
          
          {approvedCampaigns.length === 0 && (
            <div className="col-span-full text-center py-8">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-gray-600">No approved campaigns yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Approved campaigns will appear here for product tracking
              </p>
            </div>
          )}
        </div>
        
        {showViewAll && approvedCampaigns.length > 6 && (
          <div className="mt-4 text-center">
            <button 
              onClick={() => alert('Would navigate to full product tracking page')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View all products ({approvedCampaigns.length})
            </button>
          </div>
        )}
      </div>
    </div>
  )
}