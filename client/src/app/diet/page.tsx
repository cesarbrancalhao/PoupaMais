'use client'

import { useState, useEffect, useCallback } from 'react'
import Sidebar from '@/components/sidebar'
import ProtectedRoute from '@/components/ProtectedRoute'
import { Plus, Trash2, Edit3 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/app/terminology/LanguageContext'
import { dietWeightService, dietCircumferenceService, dietBmrService, dietMacroService, dietWaterService } from '@/services'
import { DietWeight, DietCircumference, DietMacroSplit, BmrCalculation, DietWaterIntake, DietWaterGoal } from '@/types'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler)

type TabKey = 'weight' | 'circumference' | 'bmr' | 'macro' | 'water'

export default function DietPage() {
  const { user } = useAuth()
  const { } = useLanguage()

  const [activeTab, setActiveTab] = useState<TabKey>('weight')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [weights, setWeights] = useState<DietWeight[]>([])
  const [newWeight, setNewWeight] = useState('')
  const [targetWeight, setTargetWeight] = useState('')

  const [circumferences, setCircumferences] = useState<DietCircumference[]>([])
  const [showNeckCm, setShowNeckCm] = useState('')
  const [showWaistCm, setShowWaistCm] = useState('')
  const [showHipCm, setShowHipCm] = useState('')
  const [showHeightCm, setShowHeightCm] = useState('')
  const [selectedCircId, setSelectedCircId] = useState<number | null>(null)
  const [lbmResult, setLbmResult] = useState<{ body_fat_pct: number; formula: string } | null>(null)

  const [bmrParams, setBmrParams] = useState({ age: '', height_cm: '', weight_kg: '', gender: 'male', activity_level: 'moderate' })
  const [bmrCalc, setBmrCalc] = useState<BmrCalculation | null>(null)

  const [macroSplits, setMacroSplits] = useState<DietMacroSplit[]>([])
  const [editingMacroId, setEditingMacroId] = useState<number | null>(null)
  const [macroForm, setMacroForm] = useState({ day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20 })

  const [waterIntakes, setWaterIntakes] = useState<DietWaterIntake[]>([])
  const [newWaterMl, setNewWaterMl] = useState('')
  const [dailyWaterTotal, setDailyWaterTotal] = useState(0)
  const [waterGoal, setWaterGoal] = useState<DietWaterGoal | null>(null)
  const [waterGoalInput, setWaterGoalInput] = useState('')

  const fetchAllData = useCallback(async () => {
    if (!user) return
    try {
      setLoading(true)
      setError(null)

      const [weightRes, circRes, bmrRes, bmrCalcRes, macroRes, waterRes, waterGoalRes] = await Promise.all([
        dietWeightService.getAll(1, 2000),
        dietCircumferenceService.getAll(1, 2000),
        dietBmrService.get(),
        dietBmrService.getCalculation(),
        dietMacroService.getAll(),
        dietWaterService.getAll(1, 2000),
        dietWaterService.getGoal(),
      ])

      setWeights(weightRes?.data || [])
      setCircumferences(circRes?.data || [])

      if (bmrRes) {
        setBmrParams({
          age: String(bmrRes.age),
          height_cm: String(bmrRes.height_cm),
          weight_kg: String(bmrRes.weight_kg),
          gender: bmrRes.gender,
          activity_level: bmrRes.activity_level,
        })
      }
      setBmrCalc(bmrCalcRes)
      setMacroSplits(macroRes || [])
      setWaterIntakes(waterRes?.data || [])
      setWaterGoal(waterGoalRes)

      const today = new Date().toISOString().split('T')[0]
      const dailyTotal = await dietWaterService.getDailyTotal(today)
      setDailyWaterTotal(dailyTotal.total_ml)
    } catch (err: unknown) {
      const error = err as { status?: number };
      if (error?.status === 401 || error?.status === 403) return
      setError('Error loading data. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { fetchAllData() }, [fetchAllData])

  const handleAddWeight = async () => {
    const val = parseFloat(newWeight)
    if (!val || val <= 0) return
    await dietWeightService.create({ weight_kg: val })
    setNewWeight('')
    fetchAllData()
  }

  const handleDeleteWeight = async (id: number) => {
    await dietWeightService.delete(id)
    fetchAllData()
  }

  const handleAddCircumference = async () => {
    const neck = parseFloat(showNeckCm)
    const waist = parseFloat(showWaistCm)
    const height = parseFloat(showHeightCm)
    if (!neck || !waist || !height) return
    const hip = showHipCm ? parseFloat(showHipCm) : undefined
    await dietCircumferenceService.create({ neck_cm: neck, waist_cm: waist, hip_cm: hip, height_cm: height })
    setShowNeckCm('')
    setShowWaistCm('')
    setShowHipCm('')
    setShowHeightCm('')
    fetchAllData()
  }

  const handleDeleteCircumference = async (id: number) => {
    await dietCircumferenceService.delete(id)
    fetchAllData()
  }

  const handleCalcLbm = async (id: number) => {
    const result = await dietCircumferenceService.getLbm(id)
    setLbmResult(result)
    setSelectedCircId(id)
  }

  const handleSaveBmr = async () => {
    const age = parseInt(bmrParams.age)
    const height = parseFloat(bmrParams.height_cm)
    const weight = parseFloat(bmrParams.weight_kg)
    if (!age || !height || !weight) return
    await dietBmrService.upsert({
      age, height_cm: height, weight_kg: weight,
      gender: bmrParams.gender, activity_level: bmrParams.activity_level,
    })
    fetchAllData()
  }

  const handleSaveMacro = async () => {
    if (editingMacroId) {
      await dietMacroService.update(editingMacroId, macroForm)
    } else {
      await dietMacroService.create(macroForm)
    }
    setEditingMacroId(null)
    setMacroForm({ day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20 })
    fetchAllData()
  }

  const handleEditMacro = (split: DietMacroSplit) => {
    setEditingMacroId(split.id)
    setMacroForm({
      day_type: split.day_type,
      protein_pct: split.protein_pct,
      carbs_pct: split.carbs_pct,
      fat_pct: split.fat_pct,
    })
  }

  const handleDeleteMacro = async (id: number) => {
    await dietMacroService.delete(id)
    fetchAllData()
  }

  const handleSeedMacros = async () => {
    await dietMacroService.seedDefaults()
    fetchAllData()
  }

  const handleAddWater = async () => {
    const ml = parseInt(newWaterMl)
    if (!ml || ml <= 0) return
    await dietWaterService.create({ amount_ml: ml })
    setNewWaterMl('')
    fetchAllData()
  }

  const handleDeleteWater = async (id: number) => {
    await dietWaterService.delete(id)
    fetchAllData()
  }

  const handleSaveWaterGoal = async () => {
    const ml = parseInt(waterGoalInput)
    if (!ml || ml <= 0) return
    await dietWaterService.upsertGoal({ goal_ml: ml })
    setWaterGoalInput('')
    fetchAllData()
  }

  const calculateMacroGrams = (tdee: number, split: DietMacroSplit) => {
    const proteinCal = tdee * (split.protein_pct / 100)
    const carbsCal = tdee * (split.carbs_pct / 100)
    const fatCal = tdee * (split.fat_pct / 100)
    return {
      protein_g: Math.round((proteinCal / 4) * 10) / 10,
      carbs_g: Math.round((carbsCal / 4) * 10) / 10,
      fat_g: Math.round((fatCal / 9) * 10) / 10,
    }
  }

  const weightChartData = {
    labels: weights.map((_, i) => String(i + 1)),
    datasets: [{
      label: 'Weight (kg)',
      data: weights.map(w => Number(w.weight_kg)),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.3,
    }],
  }

  const circumferenceChartData = {
    labels: circumferences.map((_, i) => String(i + 1)),
    datasets: [
      {
        label: 'Neck (cm)',
        data: circumferences.map(c => Number(c.neck_cm)),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.3,
        hidden: false,
      },
      {
        label: 'Waist (cm)',
        data: circumferences.map(c => Number(c.waist_cm)),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.3,
        hidden: false,
      },
      {
        label: 'Hip (cm)',
        data: circumferences.map(c => c.hip_cm ? Number(c.hip_cm) : null),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
        hidden: false,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const, labels: { boxWidth: 12, padding: 8 } },
    },
    scales: {
      x: { title: { display: true, text: 'Entry #' } },
      y: { beginAtZero: false },
    },
  }

  const waterProgressPct = waterGoal ? Math.min(100, (dailyWaterTotal / waterGoal.goal_ml) * 100) : 0
  const autoWaterGoal = weights.length > 0 ? Math.round(Number(weights[weights.length - 1].weight_kg) * 35) : 0

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen bg-gray-50">
          <Sidebar />
          <main className="flex-1 p-4 md:p-8 md:ml-64 flex items-center justify-center">
            <div data-testid="loading-spinner" className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen bg-gray-50">
          <Sidebar />
          <main className="flex-1 p-4 md:p-8 md:ml-64 flex items-center justify-center">
            <div data-testid="error-state" className="text-red-500">{error}</div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'weight', label: 'Weight' },
    { key: 'circumference', label: 'Circumference' },
    { key: 'bmr', label: 'TDEE & BMR' },
    { key: 'macro', label: 'Macronutrients' },
    { key: 'water', label: 'Water' },
  ]

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50" data-testid="diet-page">
        <Sidebar />
        <main className="flex-1 p-4 md:p-8 md:ml-64">
          <h1 className="text-xl md:text-2xl font-semibold text-gray-800 mb-6">Diet</h1>

          <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'weight' && (
            <div data-testid="weight-section" className="space-y-6">
              <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Weight Tracker</h2>

                <div className="flex flex-wrap gap-2 mb-4">
                  <input
                    type="number"
                    placeholder="Weight (kg)"
                    value={newWeight}
                    onChange={e => setNewWeight(e.target.value)}
                    step="0.1"
                    min="0.1"
                    className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-40"
                  />
                  <button
                    onClick={handleAddWeight}
                    className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>

                {weights.length > 0 && (
                  <div className="mb-6">
                    <div className="h-64">
                      <Line data={weightChartData} options={chartOptions} />
                    </div>
                  </div>
                )}

                <div className="mb-4 flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Target weight (kg)"
                    value={targetWeight}
                    onChange={e => setTargetWeight(e.target.value)}
                    step="0.1"
                    min="0.1"
                    className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-40"
                  />
                  {targetWeight && weights.length > 0 && (
                    <span className="text-sm text-gray-600">
                      {Number(weights[weights.length - 1].weight_kg) > Number(targetWeight)
                        ? `${(Number(weights[weights.length - 1].weight_kg) - Number(targetWeight)).toFixed(1)} kg to go`
                        : `Goal reached!`}
                    </span>
                  )}
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {weights.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No weight entries yet</p>
                  ) : (
                    weights.map(entry => (
                      <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <span className="font-medium text-gray-800">{Number(entry.weight_kg).toFixed(1)} kg</span>
                          <span className="text-gray-500 text-sm ml-3">{entry.date?.split('T')[0]}</span>
                        </div>
                        <button onClick={() => handleDeleteWeight(entry.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'circumference' && (
            <div data-testid="circumference-section" className="space-y-6">
              <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Circumference Tracker</h2>

                <div className="flex flex-wrap gap-2 mb-4">
                  <input type="number" placeholder="Neck (cm)" value={showNeckCm} onChange={e => setShowNeckCm(e.target.value)} step="0.1" className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-32" />
                  <input type="number" placeholder="Waist (cm)" value={showWaistCm} onChange={e => setShowWaistCm(e.target.value)} step="0.1" className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-32" />
                  <input type="number" placeholder="Hip (cm)" value={showHipCm} onChange={e => setShowHipCm(e.target.value)} step="0.1" className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-32" />
                  <input type="number" placeholder="Height (cm)" value={showHeightCm} onChange={e => setShowHeightCm(e.target.value)} step="0.1" className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-32" />
                  <button onClick={handleAddCircumference} className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1">
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>

                {circumferences.length > 0 && (
                  <div className="mb-6">
                    <div className="h-64">
                      <Line data={circumferenceChartData} options={chartOptions} />
                    </div>
                  </div>
                )}

                {lbmResult && (
                  <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-800">Body Fat: {lbmResult.body_fat_pct}%</p>
                    <p className="text-xs text-blue-600">Formula: {lbmResult.formula}</p>
                  </div>
                )}

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {circumferences.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No measurements yet</p>
                  ) : (
                    circumferences.map(entry => (
                      <div key={entry.id} className={`p-3 rounded-lg cursor-pointer transition-colors ${selectedCircId === entry.id ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 hover:bg-gray-100'}`}>
                        <div className="flex justify-between items-center" onClick={() => handleCalcLbm(entry.id)}>
                          <div className="text-sm">
                            <span className="text-gray-600">N:{Number(entry.neck_cm).toFixed(1)}</span>
                            <span className="text-gray-600 ml-2">W:{Number(entry.waist_cm).toFixed(1)}</span>
                            {entry.hip_cm && <span className="text-gray-600 ml-2">H:{Number(entry.hip_cm).toFixed(1)}</span>}
                            <span className="text-gray-400 ml-3">{entry.date?.split('T')[0]}</span>
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); handleDeleteCircumference(entry.id); }} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bmr' && (
            <div data-testid="bmr-section" className="space-y-6">
              <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">TDEE & BMR Calculator</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Age</label>
                    <input type="number" value={bmrParams.age} onChange={e => setBmrParams(p => ({ ...p, age: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Height (cm)</label>
                    <input type="number" value={bmrParams.height_cm} onChange={e => setBmrParams(p => ({ ...p, height_cm: e.target.value }))} step="0.1" className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Weight (kg)</label>
                    <input type="number" value={bmrParams.weight_kg} onChange={e => setBmrParams(p => ({ ...p, weight_kg: e.target.value }))} step="0.1" className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Gender</label>
                    <select value={bmrParams.gender} onChange={e => setBmrParams(p => ({ ...p, gender: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white">
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Activity Level</label>
                    <select value={bmrParams.activity_level} onChange={e => setBmrParams(p => ({ ...p, activity_level: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white">
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light</option>
                      <option value="moderate">Moderate</option>
                      <option value="active">Active</option>
                      <option value="very_active">Very Active</option>
                    </select>
                  </div>
                </div>

                <button onClick={handleSaveBmr} className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition mb-6">
                  Save & Calculate
                </button>

                {bmrCalc && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-green-50 rounded-lg">
                    <div>
                      <p className="text-xs text-gray-500">BMR</p>
                      <p className="text-xl font-semibold text-gray-800">{bmrCalc.bmr}</p>
                      <p className="text-xs text-gray-400">kcal/day</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">TDEE</p>
                      <p className="text-xl font-semibold text-gray-800">{bmrCalc.tdee}</p>
                      <p className="text-xs text-gray-400">kcal/day</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Weight Loss</p>
                      <p className="text-xl font-semibold text-orange-600">{Math.round((bmrCalc.tdee - 500) * 10) / 10}</p>
                      <p className="text-xs text-gray-400">kcal/day (-500)</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Bulk</p>
                      <p className="text-xl font-semibold text-green-600">{Math.round((bmrCalc.tdee + 500) * 10) / 10}</p>
                      <p className="text-xs text-gray-400">kcal/day (+500)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'macro' && (
            <div data-testid="macro-section" className="space-y-6">
              <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">Macronutrients Split</h2>
                  <button onClick={handleSeedMacros} className="text-sm text-blue-600 hover:text-blue-800">
                    Reset defaults
                  </button>
                </div>

                {bmrCalc && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">TDEE: </span>
                    <span className="font-semibold text-gray-800">{bmrCalc.tdee} kcal/day</span>
                  </div>
                )}

                <div className="mb-6 p-4 border border-gray-200 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">
                    {editingMacroId ? 'Edit Split' : 'Add Split'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">
                    <select value={macroForm.day_type} onChange={e => setMacroForm(f => ({ ...f, day_type: e.target.value }))} className="px-2 py-2 text-sm rounded-md border border-gray-300 bg-white focus:border-blue-500 focus:outline-none">
                      <option value="training">Training</option>
                      <option value="training_cardio">Training + Cardio</option>
                      <option value="cardio">Cardio</option>
                      <option value="off">Off</option>
                    </select>
                    <input type="number" placeholder="Protein %" value={macroForm.protein_pct} onChange={e => setMacroForm(f => ({ ...f, protein_pct: Number(e.target.value) }))} min="0" max="100" className="px-2 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:outline-none" />
                    <input type="number" placeholder="Carbs %" value={macroForm.carbs_pct} onChange={e => setMacroForm(f => ({ ...f, carbs_pct: Number(e.target.value) }))} min="0" max="100" className="px-2 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:outline-none" />
                    <input type="number" placeholder="Fat %" value={macroForm.fat_pct} onChange={e => setMacroForm(f => ({ ...f, fat_pct: Number(e.target.value) }))} min="0" max="100" className="px-2 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:outline-none" />
                    <button onClick={handleSaveMacro} className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition">
                      {editingMacroId ? 'Update' : 'Add'}
                    </button>
                  </div>
                  {editingMacroId && (
                    <button onClick={() => { setEditingMacroId(null); setMacroForm({ day_type: 'training', protein_pct: 40, carbs_pct: 40, fat_pct: 20 }); }} className="text-sm text-gray-500 hover:text-gray-700">
                      Cancel
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {macroSplits.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No macro splits. Click &quot;Reset defaults&quot; to create default splits.</p>
                  ) : (
                    macroSplits.map(split => {
                      const macros = bmrCalc ? calculateMacroGrams(bmrCalc.tdee, split) : null
                      return (
                        <div key={split.id} className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex justify-between items-center mb-2">
                            <h3 className="font-medium text-gray-800 capitalize">{split.day_type.replace(/_/g, ' ')}</h3>
                            <div className="flex gap-1">
                              <button onClick={() => handleEditMacro(split)} className="text-blue-600 hover:text-blue-800">
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDeleteMacro(split.id)} className="text-red-500 hover:text-red-700">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-sm text-gray-600">
                            <span>P: {split.protein_pct}%</span>
                            <span>C: {split.carbs_pct}%</span>
                            <span>F: {split.fat_pct}%</span>
                          </div>
                          {macros && (
                            <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-gray-200 text-sm">
                              <span className="text-blue-700 font-medium">{macros.protein_g}g protein</span>
                              <span className="text-orange-600 font-medium">{macros.carbs_g}g carbs</span>
                              <span className="text-green-600 font-medium">{macros.fat_g}g fat</span>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'water' && (
            <div data-testid="water-section" className="space-y-6">
              <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Water Intake Tracker</h2>

                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Today&apos;s progress</span>
                    <span className="text-sm font-medium text-gray-800">
                      {dailyWaterTotal} mL / {waterGoal ? `${waterGoal.goal_ml} mL` : `${autoWaterGoal} mL (auto)`}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{ width: `${waterProgressPct}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 text-right">{waterProgressPct.toFixed(0)}%</p>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <input
                    type="number"
                    placeholder="Amount (mL)"
                    value={newWaterMl}
                    onChange={e => setNewWaterMl(e.target.value)}
                    min="1"
                    className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-36"
                  />
                  <button onClick={handleAddWater} className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1">
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>

                <div className="mb-6 p-3 border border-gray-200 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Water Goal</h3>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder={waterGoal ? `${waterGoal.goal_ml} mL` : `${autoWaterGoal} mL (auto)`}
                      value={waterGoalInput}
                      onChange={e => setWaterGoalInput(e.target.value)}
                      min="1"
                      className="px-3 py-2 text-sm rounded-md border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none w-40"
                    />
                    <button onClick={handleSaveWaterGoal} className="bg-gray-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700 transition">
                      Set Goal
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Auto: {autoWaterGoal} mL (latest weight × 35 mL/kg)
                  </p>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {waterIntakes.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No water entries today</p>
                  ) : (
                    waterIntakes.filter(w => w.date?.split('T')[0] === new Date().toISOString().split('T')[0]).map(entry => (
                      <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-800">{entry.amount_ml} mL</span>
                        <button onClick={() => handleDeleteWater(entry.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  )
}
