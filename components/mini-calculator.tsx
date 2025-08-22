"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/utils/calculations"

interface MiniCalculatorProps {
  onApplyDownPayment?: (amount: number) => void
}

export default function MiniCalculator({ onApplyDownPayment }: MiniCalculatorProps) {
  const [vehiclePrice, setVehiclePrice] = useState(0)
  const [downPaymentPercentage, setDownPaymentPercentage] = useState(0)
  const [downPaymentAmount, setDownPaymentAmount] = useState(0)
  const [calculationMode, setCalculationMode] = useState<'percentage' | 'amount'>('percentage')

  const handlePercentageChange = (percentage: number) => {
    setDownPaymentPercentage(percentage)
    const amount = Math.ceil((vehiclePrice * percentage) / 100)
    setDownPaymentAmount(amount)
    setCalculationMode('percentage')
  }

  const handleAmountChange = (amount: number) => {
    setDownPaymentAmount(amount)
    const percentage = vehiclePrice > 0 ? (amount / vehiclePrice) * 100 : 0
    setDownPaymentPercentage(Number(percentage.toFixed(2)))
    setCalculationMode('amount')
  }

  const handleVehiclePriceChange = (price: number) => {
    setVehiclePrice(price)
    if (calculationMode === 'percentage') {
      const amount = Math.ceil((price * downPaymentPercentage) / 100)
      setDownPaymentAmount(amount)
    } else {
      const percentage = price > 0 ? (downPaymentAmount / price) * 100 : 0
      setDownPaymentPercentage(Number(percentage.toFixed(2)))
    }
  }

  const loanAmount = vehiclePrice - downPaymentAmount
  const loanPercentage = vehiclePrice > 0 ? ((loanAmount / vehiclePrice) * 100) : 0

  const quickPercentages = [10, 15, 20, 25, 30, 35, 40, 50]

  return (
    <Card className="border-purple-200 bg-purple-50">
      <CardHeader>
        <CardTitle className="text-purple-800">頭期款計算機</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="vehiclePrice">車輛價格</Label>
          <CurrencyInput
            value={vehiclePrice}
            onChange={handleVehiclePriceChange}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="downPaymentPercentage">頭期款成數 (%)</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={downPaymentPercentage}
              onChange={(e) => handlePercentageChange(Number(e.target.value))}
            />
          </div>
          <div>
            <Label htmlFor="downPaymentAmount">頭期款金額</Label>
            <CurrencyInput
              value={downPaymentAmount}
              onChange={handleAmountChange}
            />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {quickPercentages.map((percentage) => (
            <Button
              key={percentage}
              variant={downPaymentPercentage === percentage ? "default" : "outline"}
              size="sm"
              onClick={() => handlePercentageChange(percentage)}
              className="text-xs"
            >
              {percentage}%
            </Button>
          ))}
        </div>

        <div className="space-y-2 text-sm bg-white p-3 rounded">
          <div className="flex justify-between">
            <span>車輛價格：</span>
            <span className="font-medium">{formatCurrency(vehiclePrice)}</span>
          </div>
          <div className="flex justify-between text-purple-600">
            <span>頭期款：</span>
            <span className="font-bold">{formatCurrency(downPaymentAmount)} ({downPaymentPercentage.toFixed(1)}%)</span>
          </div>
          <div className="flex justify-between text-blue-600">
            <span>貸款金額：</span>
            <span className="font-bold">{formatCurrency(loanAmount)} ({loanPercentage.toFixed(1)}%)</span>
          </div>
        </div>

        {onApplyDownPayment && (
          <Button 
            onClick={() => onApplyDownPayment(downPaymentAmount)}
            className="w-full"
          >
            套用到主計算器
          </Button>
        )}

        <div className="text-xs text-gray-600 space-y-1">
          <p><strong>建議：</strong></p>
          <p>• 頭期款越高，貸款金額越少，利息負擔較輕</p>
          <p>• 一般建議頭期款至少車價的20%以上</p>
          <p>• 保留部分現金做為緊急備用金</p>
        </div>
      </CardContent>
    </Card>
  )
}
