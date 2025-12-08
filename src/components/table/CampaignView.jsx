// src/components/CampaignDetails.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

export default function CampaignDetails({ campaignId, onClose, onSuccess }) {
  const [loading, setLoading] = useState(true)
  const [campaign, setCampaign] = useState(null)
  const [brand, setBrand] = useState(null)
  const [source, setSource] = useState(null)
  const [categories, setCategories] = useState([])
  const [product, setProduct] = useState(null)
  const [compensation, setCompensation] = useState(null)
  const [contentRequirements, setContentRequirements] = useState([])

  useEffect(() => {
    loadCampaignDetails()
  }, [campaignId])

  const loadCampaignDetails = async () => {
    try {
      setLoading(true)
      
      // Load campaign with related data
      const { data: campaignData, error: campaignError } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', campaignId)
        .single()

      if (campaignError) throw campaignError
      setCampaign(campaignData)

      // Load brand
      if (campaignData.brand_id) {
        const { data: brandData } = await supabase
          .from('brands')
          .select('*')
          .eq('id', campaignData.brand_id)
          .single()
        setBrand(brandData)
      }

      // Load source
      if (campaignData.source_id) {
        const { data: sourceData } = await supabase
          .from('sources')
          .select('*')
          .eq('id', campaignData.source_id)
          .single()
        setSource(sourceData)
      }

      // Load categories for this campaign
      const { data: categoryData } = await supabase
        .from('campaign_categories')
        .select('category_id, categories(*)')
        .eq('campaign_id', campaignId)

      if (categoryData) {
        setCategories(categoryData.map(item => item.categories))
      }

      // Load product
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('campaign_id', campaignId)
        .single()

      setProduct(productData)

      // Load compensation
      const { data: compensationData } = await supabase
        .from('compensations')
        .select('*')
        .eq('campaign_id', campaignId)
        .single()

      setCompensation(compensationData)

      // Load content requirements
      if (productData?.id) {
        const { data: contentData } = await supabase
          .from('content_requirements')
          .select('*')
          .eq('product_id', productData.id)

        setContentRequirements(contentData || [])
      }

    } catch (error) {
      console.error('Error loading campaign details:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="fixed inset-0 bg-black bg-opacity-25 transition-opacity" />
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading campaign details...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="fixed inset-0 bg-black bg-opacity-25 transition-opacity" onClick={onClose} />
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl p-8">
            <div className="text-center">
              <div className="text-4xl mb-4">❌</div>
              <h3 className="text-xl font-medium text-gray-700 mb-2">Campaign Not Found</h3>
              <button
                onClick={onClose}
                className="mt-4 px-6 py-3 bg-gray-600 text-white font-medium rounded-lg hover:opacity-90 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-25 transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b px-8 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{campaign.name || 'Unnamed Campaign'}</h2>
                <p className="text-gray-600">Campaign Details</p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-120px)] px-8 py-6">
            <div className="space-y-8">
              
              {/* Campaign Info Section */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Campaign Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Collaboration Type</p>
                    <p className="font-medium text-gray-800">{campaign.collaboration_type || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                      campaign.status === 'approved' ? 'bg-green-100 text-green-800' :
                      campaign.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      campaign.status === 'declined' ? 'bg-red-100 text-red-800' :
                      campaign.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                      campaign.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {campaign.status || 'pending'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Application Date</p>
                    <p className="font-medium text-gray-800">
                      {campaign.application_date ? new Date(campaign.application_date).toLocaleDateString() : 'Not set'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Deadline</p>
                    <p className="font-medium text-gray-800">
                      {campaign.deadline_date ? new Date(campaign.deadline_date).toLocaleDateString() : 'Not set'}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Application Link</p>
                    <a 
                      href={campaign.application_link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 hover:text-blue-800 break-all"
                    >
                      {campaign.application_link || 'No link provided'}
                    </a>
                  </div>
                </div>
              </div>

              {/* Brand & Source Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Brand Card */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Brand</h3>
                  {brand ? (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Brand Name</p>
                        <p className="font-medium text-gray-800">{brand.name}</p>
                      </div>
                      {brand.country && (
                        <div>
                          <p className="text-sm text-gray-500">Country</p>
                          <p className="font-medium text-gray-800">{brand.country}</p>
                        </div>
                      )}
                      {brand.website && (
                        <div>
                          <p className="text-sm text-gray-500">Website</p>
                          <a 
                            href={brand.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:text-blue-800"
                          >
                            {brand.website}
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500">No brand information</p>
                  )}
                </div>

                {/* Source Card */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Source</h3>
                  {source ? (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Source Name</p>
                        <p className="font-medium text-gray-800">{source.name}</p>
                      </div>
                      {source.type && (
                        <div>
                          <p className="text-sm text-gray-500">Type</p>
                          <p className="font-medium text-gray-800">{source.type}</p>
                        </div>
                      )}
                      {source.url && (
                        <div>
                          <p className="text-sm text-gray-500">URL</p>
                          <a 
                            href={source.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:text-blue-800"
                          >
                            {source.url}
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500">No source information</p>
                  )}
                </div>
              </div>

              {/* Categories Section */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Categories</h3>
                {categories.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                      <span 
                        key={category.id}
                        className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full"
                      >
                        {category.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No categories assigned</p>
                )}
              </div>

              {/* Product Status Section */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Product Status</h3>
                {product ? (
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        product.status === 'received' ? 'bg-green-100 text-green-800' :
                        product.status === 'not_received' ? 'bg-yellow-100 text-yellow-800' :
                        product.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {product.status}
                      </span>
                    </div>
                    {product.received_date && (
                      <div>
                        <p className="text-sm text-gray-500">Received Date</p>
                        <p className="font-medium text-gray-800">
                          {new Date(product.received_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">No product information</p>
                )}
              </div>

              {/* Compensation Section */}
              {campaign.is_paid && compensation && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Compensation</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Amount</p>
                      <p className="font-medium text-gray-800">
                        ${parseFloat(compensation.amount || 0).toFixed(2)}
                      </p>
                    </div>
                    {compensation.compensation_type && (
                      <div>
                        <p className="text-sm text-gray-500">Payment Type</p>
                        <p className="font-medium text-gray-800">{compensation.compensation_type}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        compensation.status === 'completed' ? 'bg-green-100 text-green-800' :
                        compensation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        compensation.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {compensation.status}
                      </span>
                    </div>
                    {compensation.received_date && (
                      <div>
                        <p className="text-sm text-gray-500">Payment Received</p>
                        <p className="font-medium text-gray-800">
                          {new Date(compensation.received_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Content Requirements Section */}
              {contentRequirements.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Content Requirements</h3>
                  <div className="space-y-4">
                    {contentRequirements.map(req => (
                      <div key={req.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-500">Type</p>
                            <p className="font-medium text-gray-800">{req.content_type || 'Not specified'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Platform</p>
                            <p className="font-medium text-gray-800">{req.platform || 'Not specified'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Status</p>
                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                              req.status === 'completed' ? 'bg-green-100 text-green-800' :
                              req.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              req.status === 'not_started' ? 'bg-gray-100 text-gray-800' :
                              req.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {req.status}
                            </span>
                          </div>
                          {req.completed_date && (
                            <div>
                              <p className="text-sm text-gray-500">Completed</p>
                              <p className="font-medium text-gray-800">
                                {new Date(req.completed_date).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                          {req.content_url && (
                            <div className="md:col-span-2">
                              <p className="text-sm text-gray-500">Content URL</p>
                              <a 
                                href={req.content_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="font-medium text-blue-600 hover:text-blue-800 break-all"
                              >
                                {req.content_url}
                              </a>
                            </div>
                          )}
                          {req.requirements && (
                            <div className="md:col-span-2">
                              <p className="text-sm text-gray-500">Requirements</p>
                              <p className="font-medium text-gray-800 whitespace-pre-wrap">{req.requirements}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes Section */}
              {campaign.notes && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Notes</h3>
                  <p className="text-gray-800 whitespace-pre-wrap">{campaign.notes}</p>
                </div>
              )}

              {/* Footer */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    // You could add edit functionality here
                    console.log('Edit campaign:', campaignId)
                    onClose()
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition"
                >
                  Edit Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}