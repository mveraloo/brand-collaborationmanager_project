// src/components/Campaigns/CampaignForm.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function CampaignForm({ onClose, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [brands, setBrands] = useState([])
  const [sources, setSources] = useState([])
  const [categories, setCategories] = useState([])
  
  const [formData, setFormData] = useState({
    name: '', // Optional name field
    brand_id: null,
    source_id: null,
    category_id: null,
    collaboration_type: '',
    application_date: new Date().toISOString().split('T')[0],
    deadline_date: '',
    application_link: '',
    is_paid: false,
    payment_amount: '',
    notes: ''
  })

  // Load initial data
  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const [brandsRes, sourcesRes, categoriesRes] = await Promise.all([
        supabase.from('brands').select('id, name, country').order('name'),
        supabase.from('sources').select('id, name, type').order('name'),
        supabase.from('categories').select('id, name').order('name')
      ])

      setBrands(brandsRes.data || [])
      setSources(sourcesRes.data || [])
      setCategories(categoriesRes.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      // Create campaign name from source + brand + year if not provided
      const selectedBrand = brands.find(b => b.id === formData.brand_id)
      const selectedSource = sources.find(s => s.id === formData.source_id)
      
      let campaignName = formData.name
      if (!campaignName && selectedBrand && selectedSource) {
        const year = new Date().getFullYear()
        campaignName = `${selectedSource.name} - ${selectedBrand.name} ${year}`
      } else if (!campaignName && selectedBrand) {
        const year = new Date().getFullYear()
        campaignName = `${selectedBrand.name} ${year} Campaign`
      }
      
      // Create campaign in campaigns table
      const { data: campaign, error } = await supabase
        .from('campaigns')
        .insert([{
          user_id: user.id,
          name: campaignName,
          brand_id: formData.brand_id || null,
          source_id: formData.source_id || null,
          collaboration_type: formData.collaboration_type,
          application_link: formData.application_link || null,
          application_date: formData.application_date,
          deadline_date: formData.deadline_date || null,
          is_paid: formData.is_paid,
          notes: formData.notes || null,
          status: 'pending'
        }])
        .select()
        .single()

      if (error) throw error

      // Add to campaign_categories junction table (REQUIRED)
      if (!formData.category_id) {
        throw new Error('Please select a category')
      }
      
      await supabase
        .from('campaign_categories')
        .insert([{
          campaign_id: campaign.id,
          category_id: formData.category_id
        }])

      // Create product record (one per campaign)
      await supabase
        .from('products')
        .insert([{
          user_id: user.id,
          campaign_id: campaign.id,
          status: 'not_received'
        }])

      // Create compensation record if campaign is paid
      if (formData.is_paid && formData.payment_amount) {
        const { error: compError } = await supabase
          .from('compensations')
          .insert([{
            user_id: user.id,
            campaign_id: campaign.id,
            compensation_type: null,
            amount: parseFloat(formData.payment_amount),
            status: 'pending'
          }])

        if (compError) throw compError
      }

      onSuccess()
      onClose()
      
    } catch (error) {
      console.error('Error creating campaign:', error)
      alert(error.message || 'Error creating campaign')
    } finally {
      setLoading(false)
    }
  }

  const handleAddNewBrand = async () => {
    const brandName = prompt('Enter new brand name:')
    if (!brandName) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { data: brand, error } = await supabase
        .from('brands')
        .insert([{
          user_id: user.id,
          name: brandName,
          country: null,
          contact_email: null,
          website: null
        }])
        .select()
        .single()

      if (error) throw error

      setBrands([...brands, brand])
      setFormData({...formData, brand_id: brand.id})
      
    } catch (error) {
      console.error('Error creating brand:', error)
      alert('Error creating brand: ' + error.message)
    }
  }

  const handleAddNewSource = async () => {
    const sourceName = prompt('Enter new source name:')
    if (!sourceName) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { data: source, error } = await supabase
        .from('sources')
        .insert([{
          user_id: user.id,
          name: sourceName,
          type: null,
          url: null
        }])
        .select()
        .single()

      if (error) throw error

      setSources([...sources, source])
      setFormData({...formData, source_id: source.id})
      
    } catch (error) {
      console.error('Error creating source:', error)
      alert('Error creating source: ' + error.message)
    }
  }

  const handleAddNewCategory = async () => {
    const categoryName = prompt('Enter new category:')
    if (!categoryName) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { data: category, error } = await supabase
        .from('categories')
        .insert([{
          user_id: user.id,
          name: categoryName
        }])
        .select()
        .single()

      if (error) throw error

      // Add to local state
      setCategories([...categories, category])
      
      // Also update form to use the new category
      setFormData({...formData, category_id: category.id})

    } catch (error) {
      console.error('Error creating category:', error)
      alert('Error creating category: ' + error.message)
    }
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
                <h2 className="text-2xl font-bold text-gray-800">New Campaign</h2>
                <p className="text-gray-600">Add a new brand collaboration</p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Form */}
          <div className="overflow-y-auto max-h-[calc(90vh-120px)] px-8 py-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Campaign Name (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Campaign Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  placeholder="e.g., Nike Summer 2024 Campaign"
                />
                <p className="mt-1 text-xs text-gray-500">
                  If left blank, will be auto-generated from Source + Brand + Year
                </p>
              </div>

              {/* Collaboration Type - REQUIRED */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Collaboration Type *
                </label>
                <input
                  type="text"
                  value={formData.collaboration_type}
                  onChange={(e) => setFormData({...formData, collaboration_type: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  placeholder="e.g., Instagram Post, YouTube Video, Blog Review"
                  required
                />
              </div>

              {/* Brand & Source */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Source *
                    </label>
                    <button
                      type="button"
                      onClick={handleAddNewSource}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      + Add New
                    </button>
                  </div>
                  <select
                    value={formData.source_id || ''}
                    onChange={(e) => setFormData({...formData, source_id: e.target.value ? Number(e.target.value) : null})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  >
                    <option value="">Select a source...</option>
                    {sources.map(source => (
                      <option key={source.id} value={source.id}>
                        {source.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Brand *
                    </label>
                    <button
                      type="button"
                      onClick={handleAddNewBrand}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      + Add New
                    </button>
                  </div>
                  <select
                    value={formData.brand_id || ''}
                    onChange={(e) => setFormData({...formData, brand_id: e.target.value ? Number(e.target.value) : null})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  >
                    <option value="">Select a brand...</option>
                    {brands.map(brand => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name} {brand.country ? `(${brand.country})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Categories - REQUIRED (Single Selection) */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Category *
                  </label>
                  <button
                    type="button"
                    onClick={handleAddNewCategory}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    + Add New
                  </button>
                </div>
                
                {categories.length === 0 ? (
                  <div className="text-center py-4 border border-gray-300 rounded-lg bg-gray-50">
                    <p className="text-gray-600 mb-2">No categories yet</p>
                    <p className="text-sm text-gray-500">Click "+ Add New" to create your first category</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {categories.map(category => (
                      <label
                        key={category.id}
                        className={`flex items-center p-3 border rounded-lg cursor-pointer transition ${
                          formData.category_id === category.id
                            ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200'
                            : 'bg-white border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="category"
                          value={category.id}
                          checked={formData.category_id === category.id}
                          onChange={(e) => setFormData({...formData, category_id: Number(e.target.value)})}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                          required
                        />
                        <span className="ml-3 text-sm font-medium text-gray-700">
                          {category.name}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
                
                {!formData.category_id && categories.length > 0 && (
                  <p className="mt-2 text-sm text-red-600">Please select a category</p>
                )}
              </div>

              {/* Paid Status - REQUIRED */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Is this collaboration paid? *
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="is_paid"
                      checked={formData.is_paid === true}
                      onChange={() => setFormData({...formData, is_paid: true, payment_amount: ''})}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      required
                    />
                    <span className="ml-2 text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="is_paid"
                      checked={formData.is_paid === false}
                      onChange={() => setFormData({...formData, is_paid: false, payment_amount: ''})}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      required
                    />
                    <span className="ml-2 text-gray-700">No</span>
                  </label>
                </div>
              </div>

              {/* Payment Amount - Only show when is_paid is true */}
              {formData.is_paid && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Amount *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.payment_amount}
                      onChange={(e) => setFormData({...formData, payment_amount: e.target.value})}
                      className="w-full pl-7 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      placeholder="0.00"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">USD</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Application Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Application Link (Optional)
                </label>
                <input
                  type="url"
                  value={formData.application_link}
                  onChange={(e) => setFormData({...formData, application_link: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  placeholder="https://example.com/application"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Application Date *
                  </label>
                  <input
                    type="date"
                    value={formData.application_date}
                    onChange={(e) => setFormData({...formData, application_date: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deadline Date *
                  </label>
                  <input
                    type="date"
                    value={formData.deadline_date}
                    onChange={(e) => setFormData({...formData, deadline_date: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  placeholder="Additional details, requirements, or notes..."
                />
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !formData.category_id || !formData.collaboration_type || !formData.brand_id || !formData.source_id || (formData.is_paid && !formData.payment_amount)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:opacity-90 transition flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <span>+</span>
                      Create Campaign
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}