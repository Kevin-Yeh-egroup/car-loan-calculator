"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CurrencyInput } from "@/components/ui/currency-input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { BasicLoanData, EarlyRepaymentData } from "@/types/loan"
import { calculateLoan, formatCurrency, formatPercentage, calculateRemainingBalance, calculateNewMonthlyPayment, calculateNewLoanTerm } from "@/utils/calculations"

interface EarlyRepaymentCalculatorProps {
  basicData: BasicLoanData
}

export default function EarlyRepaymentCalculator({ basicData }: EarlyRepaymentCalculatorProps) {
  const [repaymentData, setRepaymentData] = useState<EarlyRepaymentData>({
    prepaymentYear: 1,
    prepaymentMethod: "全額清償",
    prepaymentAmount: 0,
  })

  const basicResult = calculateLoan(basicData)
  const monthlyRate = basicData.annualRate / 100 / 12
  const monthsPaid = repaymentData.prepaymentYear * 12

  const remainingBalance = calculateRemainingBalance(
    basicResult.loanAmount,
    basicResult.monthlyPayment,
    monthlyRate,
    monthsPaid,
    basicData.repaymentMethod,
  )

  let actualPrepayment = 0
  let savedInterest = 0
  let netSavings = 0
  let penaltyFee = 0
  let adjustedRemainingBalance = remainingBalance

  if (repaymentData.prepaymentMethod === "全額清償") {
    actualPrepayment = remainingBalance
    penaltyFee = Math.ceil(remainingBalance * (basicData.penaltyRate / 100))
    adjustedRemainingBalance = 0
    
    // Calculate remaining interest if loan continues
    const remainingMonths = basicData.loanYears * 12 - monthsPaid
    const rawSavedInterest = basicResult.monthlyPayment * remainingMonths - remainingBalance
    savedInterest = Math.ceil(rawSavedInterest)
    netSavings = Math.ceil(savedInterest - penaltyFee)
  } else if (
    repaymentData.prepaymentMethod === "部分清償-期限不變" ||
    repaymentData.prepaymentMethod === "部分清償-期限縮短"
  ) {
    actualPrepayment = Math.min(repaymentData.prepaymentAmount, remainingBalance)
    // 部分清償後的剩餘本金
    adjustedRemainingBalance = Math.max(0, remainingBalance - actualPrepayment)
    // 違約金應該基於提前還款金額計算
    penaltyFee = Math.ceil(actualPrepayment * (basicData.penaltyRate / 100))
    
    if (repaymentData.prepaymentMethod === "部分清償-期限不變") {
      // 期限不變，月付金減少
      const remainingMonths = basicData.loanYears * 12 - monthsPaid
      const newMonthlyPayment = adjustedRemainingBalance > 0 ? 
        calculateNewMonthlyPayment(adjustedRemainingBalance, monthlyRate, remainingMonths) : 0
      const originalRemainingPayments = basicResult.monthlyPayment * remainingMonths
      const newRemainingPayments = newMonthlyPayment * remainingMonths
      savedInterest = Math.ceil(originalRemainingPayments - newRemainingPayments)
    } else {
      // 期限縮短，月付金不變
      const newLoanMonths = adjustedRemainingBalance > 0 ? 
        calculateNewLoanTerm(adjustedRemainingBalance, basicResult.monthlyPayment, monthlyRate) : 0
      const remainingMonths = basicData.loanYears * 12 - monthsPaid
      const monthsSaved = Math.max(0, remainingMonths - newLoanMonths)
      savedInterest = Math.ceil(basicResult.monthlyPayment * monthsSaved)
    }
    
    netSavings = Math.ceil(savedInterest - penaltyFee)
  }

  const updateRepaymentData = (field: keyof EarlyRepaymentData, value: any) => {
    setRepaymentData({ ...repaymentData, [field]: value })
  }

  const yearOptions = Array.from({ length: basicData.loanYears }, (_, i) => i + 1)
  const prepaymentMethods = ["全額清償", "部分清償-期限不變", "部分清償-期限縮短"]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">基本資料參考</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>貸款金額：</span>
              <span className="font-medium">{formatCurrency(basicResult.loanAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>年利率：</span>
              <span className="font-medium">{formatPercentage(basicData.annualRate)}</span>
            </div>
            <div className="flex justify-between">
              <span>貸款年期：</span>
              <span className="font-medium">{basicData.loanYears}年</span>
            </div>
            <div className="flex justify-between">
              <span>違約金率：</span>
              <span className="font-medium">{formatPercentage(basicData.penaltyRate)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>提前還款條件</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="prepaymentYear">提前還款時間點</Label>
              <Select
                value={repaymentData.prepaymentYear.toString()}
                onValueChange={(value) => updateRepaymentData("prepaymentYear", Number(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      第{year}年
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="prepaymentMethod">提前還款方式</Label>
              <Select
                value={repaymentData.prepaymentMethod}
                onValueChange={(value) => updateRepaymentData("prepaymentMethod", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {prepaymentMethods.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {repaymentData.prepaymentMethod !== "全額清償" && (
              <div>
                <Label htmlFor="prepaymentAmount">提前還款金額</Label>
                <CurrencyInput
                  value={repaymentData.prepaymentAmount}
                  onChange={(value) => updateRepaymentData("prepaymentAmount", value)}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800">注意事項</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-yellow-800">
            <div>• 提前還款需支付違約金：{formatPercentage(basicData.penaltyRate)}</div>
            <div>• 請確保有足夠的流動資金應付日常開支</div>
            <div>• 建議評估其他投資機會的報酬率</div>
            <div>• 實際違約金計算方式請洽詢貸款機構</div>
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">提前還款試算結果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span>原始貸款金額：</span>
              <span className="font-bold">{formatCurrency(basicResult.loanAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>原剩餘本金：</span>
              <span className="font-bold text-blue-600">{formatCurrency(remainingBalance)}</span>
            </div>
            {repaymentData.prepaymentMethod !== "全額清償" && actualPrepayment > 0 && (
              <div className="flex justify-between">
                <span>清償後剩餘本金：</span>
                <span className="font-bold text-purple-600">{formatCurrency(adjustedRemainingBalance)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>違約金：</span>
              <span className="font-bold text-red-600">{formatCurrency(penaltyFee)}</span>
            </div>
            <div className="flex justify-between">
              <span>節省利息：</span>
              <span className="font-bold text-green-600">{formatCurrency(savedInterest)}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span>淨節省金額：</span>
              <span className={`font-bold text-xl ${netSavings >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatCurrency(netSavings)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">計算公式說明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <strong>1. 剩餘本金計算：</strong>
              <div>
                {basicData.repaymentMethod === "本息平均攤還" ? "本息平均攤還公式計算" : "本金平均攤還公式計算"} ={" "}
                <strong>{formatCurrency(remainingBalance)}</strong>
              </div>
            </div>
            <div>
              <strong>2. 違約金計算：</strong>
              <div>
                {repaymentData.prepaymentMethod === "全額清償" ? (
                  <>剩餘本金 × 違約金率 = {formatCurrency(remainingBalance)} × {formatPercentage(basicData.penaltyRate)} = <strong>{formatCurrency(penaltyFee)}</strong></>
                ) : (
                  <>提前還款金額 × 違約金率 = {formatCurrency(actualPrepayment)} × {formatPercentage(basicData.penaltyRate)} = <strong>{formatCurrency(penaltyFee)}</strong></>
                )}
              </div>
            </div>
            <div>
              <strong>3. 節省利息計算：</strong>
              <div>
                未來應付利息 - 提前還款利息 = <strong>{formatCurrency(savedInterest)}</strong>
              </div>
            </div>
            <div>
              <strong>4. 淨節省金額：</strong>
              <div>
                節省利息 - 違約金 = {formatCurrency(savedInterest)} - {formatCurrency(penaltyFee)} ={" "}
                <strong>{formatCurrency(netSavings)}</strong>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prepayment Method Comparison */}
        <div className="space-y-4">
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-red-800">全額清償</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div>
                <strong>優點：</strong>完全解除債務，節省最多利息
              </div>
              <div>
                <strong>缺點：</strong>需要大筆資金，影響流動性
              </div>
              <div>
                <strong>適合：</strong>資金充裕，無其他投資規劃
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-800">部分清償-期限不變</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div>
                <strong>優點：</strong>降低月付金，減輕還款壓力
              </div>
              <div>
                <strong>缺點：</strong>總利息節省有限
              </div>
              <div>
                <strong>適合：</strong>希望減輕月付金負擔
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800">部分清償-期限縮短</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div>
                <strong>優點：</strong>縮短還款期限，節省較多利息
              </div>
              <div>
                <strong>缺點：</strong>月付金維持不變
              </div>
              <div>
                <strong>適合：</strong>希望提早還清貸款
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
