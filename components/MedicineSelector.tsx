'use client'

import { useState, useEffect } from 'react'
import { useAuthi } from '@/contexts/AuthiContext'
import { Medicine } from '@/types'

export default function MedicineSelector() {
  const { 
    selectedICDCodes,
    selectedMedicines,
    setSelectedMedicines,
    planType
  } = useAuthi()

  const [availableMedicines, setAvailableMedicines] = useState<Medicine[]>([])
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedClass, setSelectedClass] = useState('')

  // Load medicines based on selected conditions
  useEffect(() => {
    if (selectedICDCodes.length > 0) {
      // This would normally fetch from the API
      // For now, we'll use sample data
      const sampleMedicines: Medicine[] = [
        {
          name: "Enalapril 10mg",
          active_ingredient: "Enalapril",
          medicine_class: "ACE inhibitors: Plain",
          strength: "10mg",
          cda_core_priority_saver: 65,
          cda_executive_comprehensive: 75,
          excluded_plans: [],
          condition: "Cardiac failure"
        },
        {
          name: "Metformin 500mg",
          active_ingredient: "Metformin",
          medicine_class: "Anti-diabetic agents: Biguanides",
          strength: "500mg",
          cda_core_priority_saver: 50,
          cda_executive_comprehensive: 50,
          excluded_plans: [],
          condition: "Diabetes mellitus Type 2"
        },
        {
          name: "Losartan 50mg",
          active_ingredient: "Losartan",
          medicine_class: "Angiotensin II antagonists: Plain",
          strength: "50mg",
          cda_core_priority_saver: 75,
          cda_executive_comprehensive: 110,
          excluded_plans: ["keycare"],
          condition: "Hypertension"
        }
      ]
      
      setAvailableMedicines(sampleMedicines)
      setFilteredMedicines(sampleMedicines)
    }
  }, [selectedICDCodes])

  // Filter medicines based on search and class
  useEffect(() => {
    let filtered = availableMedicines

    if (searchTerm) {
      filtered = filtered.filter(medicine =>
        medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medicine.active_ingredient.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medicine.medicine_class.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedClass) {
      filtered = filtered.filter(medicine => medicine.medicine_class === selectedClass)
    }

    setFilteredMedicines(filtered)
  }, [availableMedicines, searchTerm, selectedClass])

  const handleMedicineToggle = (medicine: Medicine) => {
    const isSelected = selectedMedicines.some(m => m.name === medicine.name)
    
    if (isSelected) {
      setSelectedMedicines(selectedMedicines.filter(m => m.name !== medicine.name))
    } else {
      setSelectedMedicines([...selectedMedicines, medicine])
    }
  }

  const getMedicineClasses = () => {
    const classes = [...new Set(availableMedicines.map(m => m.medicine_class))]
    return classes
  }

  const isMedicineExcluded = (medicine: Medicine) => {
    return medicine.excluded_plans.includes(planType)
  }

  const getMedicineCost = (medicine: Medicine) => {
    if (['core', 'priority', 'saver'].includes(planType)) {
      return medicine.cda_core_priority_saver
    } else {
      return medicine.cda_executive_comprehensive
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-2">
          Medicine Selection
        </h2>
        <p className="text-gray-600">
          Select appropriate medications for the confirmed conditions. 
          Costs are calculated based on your plan type.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Medicines
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, ingredient, or class..."
              className="input-field"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Medicine Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input-field"
            >
              <option value="">All Classes</option>
              {getMedicineClasses().map((medClass, index) => (
                <option key={index} value={medClass}>{medClass}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Available Medicines */}
      {filteredMedicines.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="text-gray-500">
            {availableMedicines.length === 0 
              ? "No medicines available. Please select ICD codes first."
              : "No medicines match your search criteria."
            }
          </p>
        </div>
      ) : (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Available Medicines ({filteredMedicines.length})
          </h3>
          
          <div className="space-y-3">
            {filteredMedicines.map((medicine, index) => {
              const isSelected = selectedMedicines.some(m => m.name === medicine.name)
              const isExcluded = isMedicineExcluded(medicine)
              const cost = getMedicineCost(medicine)
              
              return (
                <div
                  key={index}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors duration-200 ${
                    isSelected 
                      ? 'border-primary-500 bg-primary-50' 
                      : isExcluded
                      ? 'border-red-200 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => !isExcluded && handleMedicineToggle(medicine)}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={isExcluded}
                      onChange={() => handleMedicineToggle(medicine)}
                      className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded disabled:opacity-50"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{medicine.name}</span>
                        <span className="text-sm text-gray-500">({medicine.strength})</span>
                        {isExcluded && (
                          <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded">
                            Not available on {planType} plans
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{medicine.active_ingredient}</p>
                      <p className="text-xs text-gray-500 mb-2">{medicine.medicine_class}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-600">
                          CDA Cost: R{cost}
                        </span>
                        <span className="text-gray-500">
                          Condition: {medicine.condition}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Selected Medicines Summary */}
      {selectedMedicines.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Selected Medicines ({selectedMedicines.length})
          </h3>
          
          <div className="space-y-3">
            {selectedMedicines.map((medicine, index) => {
              const cost = getMedicineCost(medicine)
              const isExcluded = isMedicineExcluded(medicine)
              
              return (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <span className="font-medium text-gray-900">{medicine.name}</span>
                    <p className="text-sm text-gray-600">{medicine.active_ingredient}</p>
                    <p className="text-xs text-gray-500">R{cost} • {medicine.condition}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isExcluded && (
                      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
                        Requires motivation
                      </span>
                    )}
                    <button
                      onClick={() => handleMedicineToggle(medicine)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          
          {/* Total Cost */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-900">Total Monthly Cost:</span>
              <span className="font-bold text-lg text-gray-900">
                R{selectedMedicines.reduce((total, medicine) => total + getMedicineCost(medicine), 0)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
