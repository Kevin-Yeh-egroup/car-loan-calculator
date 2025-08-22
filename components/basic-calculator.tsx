"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CurrencyInput } from "@/components/ui/currency-input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import MiniCalculator from "@/components/mini-calculator"
import type { BasicLoanData } from "@/types/loan"
import { calculateLoan, formatCurrency, formatPercentage, calculateMonthlyBreakdown, calculateCompletionDate, calculateRemainingBalanceAtMonth, type MonthlyBreakdown } from "@/utils/calculations"
import { useState, useEffect } from "react"

interface BasicCalculatorProps {
  data: BasicLoanData
  setData: (data: BasicLoanData) => void
}

export default function BasicCalculator({ data, setData }: BasicCalculatorProps) {
  // 根據初始數據判斷是否為自訂年期
  const [isCustomYears, setIsCustomYears] = useState(![1, 2, 3, 4, 5, 6, 7].includes(data.loanYears))
  const [customYearsInput, setCustomYearsInput] = useState(data.customYears.toString())
  const result = calculateLoan(data)
  const monthlyRate = data.annualRate / 100 / 12
  const totalMonths = data.loanYears * 12
  const monthlyBreakdown = calculateMonthlyBreakdown(
    result.loanAmount,
    result.monthlyPayment,
    monthlyRate,
    totalMonths,
    data.repaymentMethod,
    12 // 顯示前12個月
  )

  const updateData = (field: keyof BasicLoanData, value: any) => {
    setData({ ...data, [field]: value })
  }

  // 當 customYearsInput 變化時更新 data
  useEffect(() => {
    const numValue = Number.parseInt(customYearsInput, 10)
    if (!isNaN(numValue) && numValue >= 1 && numValue <= 20) {
      updateData("customYears", numValue)
      if (isCustomYears) {
        updateData("loanYears", numValue)
      }
    }
  }, [customYearsInput, isCustomYears])

  const loanTypes = ["新車貸款", "中古車貸款", "機車貸款"]
  const yearOptions = ["1", "2", "3", "4", "5", "6", "7", "其他（自訂）"]
  const repaymentMethods = ["本息平均攤還", "本金平均攤還"]

  // Interest rate stress test
  const stressTestRates = []
  for (let i = -1; i <= 1; i += 0.25) {
    const testRate = data.annualRate + i
    if (testRate >= 0) {
      const testData = { ...data, annualRate: testRate }
      const testResult = calculateLoan(testData)
      stressTestRates.push({
        change: i,
        rate: testRate,
        payment: testResult.monthlyPayment,
        difference: Math.ceil(testResult.monthlyPayment - result.monthlyPayment),
      })
    }
  }

  // 處理年期選擇變更
  const handleYearOptionChange = (value: string) => {
    if (value === "其他（自訂）") {
      setIsCustomYears(true)
      // 使用當前的 customYears 值
      updateData("loanYears", data.customYears)
    } else {
      setIsCustomYears(false)
      const numValue = Number.parseInt(value, 10)
      updateData("loanYears", numValue)
    }
  }

  // 處理自訂年期輸入變更
  const handleCustomYearsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCustomYearsInput(value)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>基本資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="loanType">貸款類型</Label>
              <Select value={data.loanType} onValueChange={(value) => updateData("loanType", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {loanTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="vehiclePrice">車輛價格</Label>
              <CurrencyInput
                value={data.vehiclePrice}
                onChange={(value) => updateData("vehiclePrice", value)}
              />
            </div>

            <div>
              <Label htmlFor="downPayment">頭期款</Label>
              <CurrencyInput
                value={data.downPayment}
                onChange={(value) => updateData("downPayment", value)}
              />
            </div>

            <div>
              <Label htmlFor="annualRate">年利率 (%)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="20"
                value={data.annualRate}
                onChange={(e) => {
                  const value = e.target.value
                  const numValue = value === '' ? 0 : Number(value)
                  updateData("annualRate", numValue)
                }}
                onFocus={(e) => {
                  if (e.target.value === '0') {
                    e.target.select()
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>貸款條件</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="loanYears">貸款年期</Label>
              <Select
                value={isCustomYears ? "其他（自訂）" : data.loanYears.toString()}
                onValueChange={handleYearOptionChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year === "其他（自訂）" ? year : `${year}年`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isCustomYears && (
              <div>
                <Label htmlFor="customYears">自訂年期</Label>
                <input
                  id="customYears"
                  type="number"
                  min="1"
                  max="20"
                  step="1"
                  value={customYearsInput}
                  onChange={handleCustomYearsChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
                <div className="text-xs text-gray-500 mt-1">請輸入1-20年之間的年期 (目前設定: {data.loanYears}年)</div>
              </div>
            )}

            <div>
              <Label htmlFor="repaymentMethod">還款方式</Label>
              <Select value={data.repaymentMethod} onValueChange={(value) => updateData("repaymentMethod", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {repaymentMethods.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>費用設定</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="processingFee">手續費</Label>
              <CurrencyInput
                value={data.processingFee}
                onChange={(value) => updateData("processingFee", value)}
              />
            </div>

            <div>
              <Label htmlFor="insuranceFee">保險費</Label>
              <CurrencyInput
                value={data.insuranceFee}
                onChange={(value) => updateData("insuranceFee", value)}
              />
            </div>

            <div>
              <Label htmlFor="registrationFee">動保設定費</Label>
              <CurrencyInput
                value={data.registrationFee}
                onChange={(value) => updateData("registrationFee", value)}
              />
            </div>

            <div>
              <Label htmlFor="penaltyRate">違約金率 (%)</Label>
              <Input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={data.penaltyRate}
                onChange={(e) => {
                  const value = e.target.value
                  const numValue = value === '' ? 0 : Number(value)
                  updateData("penaltyRate", numValue)
                }}
                onFocus={(e) => {
                  if (e.target.value === '0') {
                    e.target.select()
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        <MiniCalculator
          onApplyDownPayment={(amount) => {
            updateData("downPayment", amount)
          }}
        />
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">計算結果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.vehiclePrice === 0 && data.downPayment === 0 && data.annualRate === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-500 text-lg mb-2">請輸入貸款資料</div>
                <div className="text-gray-400 text-sm">
                  填寫車輛價格、頭期款和年利率等資訊，即可開始計算
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span>貸款金額：</span>
                  <span className="font-bold text-blue-600">{formatCurrency(result.loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>每月還款：</span>
                  <span className="font-bold text-xl text-green-600">{formatCurrency(result.monthlyPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span>總利息支出：</span>
                  <span className="font-bold text-red-600">{formatCurrency(result.totalInterest)}</span>
                </div>
                <div className="flex justify-between">
                  <span>總前置費用：</span>
                  <span className="text-gray-600">{formatCurrency(result.totalUpfrontFees)}</span>
                </div>
                <div className="text-xs text-gray-500 ml-4">
                  （含手續費 {formatCurrency(data.processingFee)}、保險費 {formatCurrency(data.insuranceFee)}、動保設定費 {formatCurrency(data.registrationFee)}）
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>總成本：</span>
                  <span className="font-bold text-xl text-red-600">{formatCurrency(result.totalCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span>實拿金額：</span>
                  <span className="font-bold text-xl text-purple-600">{formatCurrency(result.actualAmount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>年化總成本率(APR)：</span>
                  <span className="font-bold text-2xl text-red-600">{formatPercentage(result.apr)}</span>
                </div>
                {result.loanAmount > 0 && (
                  <div className="flex justify-between">
                    <span>預計完成日期：</span>
                    <span className="font-bold text-green-600">
                      {calculateCompletionDate(new Date(), totalMonths).toLocaleDateString("zh-TW", {
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                      })}
                    </span>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">計算公式說明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <strong>1. 貸款金額：</strong>
              <div>
                車輛價格 - 頭期款 = {formatCurrency(data.vehiclePrice)} - {formatCurrency(data.downPayment)} ={" "}
                <strong>{formatCurrency(result.loanAmount)}</strong>
              </div>
            </div>
            <div>
              <strong>2. 月利率：</strong>
              <div>
                年利率 ÷ 12 = {data.annualRate}% ÷ 12 = <strong>{formatPercentage(data.annualRate / 12)}</strong>
              </div>
            </div>
            <div>
              <strong>3. 每月還款：</strong>
              {data.repaymentMethod === "本息平均攤還" ? (
                <div className="ml-4 text-xs space-y-1">
                  <div>採用本息平均攤還公式：</div>
                  <div>月付金 = 貸款金額 × [月利率 × (1+月利率)^總期數] ÷ [(1+月利率)^總期數 - 1]</div>
                  <div>月付金 = {formatCurrency(result.loanAmount)} × [{formatPercentage(monthlyRate)} × (1+{formatPercentage(monthlyRate)})^{totalMonths}] ÷ [(1+{formatPercentage(monthlyRate)})^{totalMonths} - 1]</div>
                  <div className="font-medium">= <strong>{formatCurrency(result.monthlyPayment)}</strong></div>
                </div>
              ) : (
                <div className="ml-4 text-xs space-y-1">
                  <div>採用本金平均攤還：</div>
                  <div>每月本金 = 貸款金額 ÷ 總期數 = {formatCurrency(result.loanAmount)} ÷ {totalMonths} = {formatCurrency(Math.ceil(result.loanAmount / totalMonths))}</div>
                  <div>首月利息 = 貸款金額 × 月利率 = {formatCurrency(result.loanAmount)} × {formatPercentage(monthlyRate)} = {formatCurrency(Math.ceil(result.loanAmount * monthlyRate))}</div>
                  <div className="font-medium">首月月付金 = <strong>{formatCurrency(result.monthlyPayment)}</strong></div>
                </div>
              )}
            </div>
            <div>
              <strong>4. 總利息支出：</strong>
              {data.repaymentMethod === "本息平均攤還" ? (
                <div className="ml-4 text-xs space-y-1">
                  <div>本息平均攤還總利息計算：</div>
                  <div>總還款金額 = 月付金 × 總期數 = {formatCurrency(result.monthlyPayment)} × {totalMonths} = {formatCurrency(result.monthlyPayment * totalMonths)}</div>
                  <div>總利息支出 = 總還款金額 - 貸款金額</div>
                  <div>= {formatCurrency(result.monthlyPayment * totalMonths)} - {formatCurrency(result.loanAmount)}</div>
                  <div className="font-medium">= <strong>{formatCurrency(result.totalInterest)}</strong></div>
                </div>
              ) : (
                <div className="ml-4 text-xs space-y-1">
                  <div>本金平均攤還總利息計算：</div>
                  <div>利息逐月遞減，總利息 = Σ(剩餘本金 × 月利率)</div>
                  <div>= (貸款金額 + (貸款金額-每月本金) + ... + 每月本金) × 月利率</div>
                  <div className="font-medium">= <strong>{formatCurrency(result.totalInterest)}</strong></div>
                </div>
              )}
            </div>
            <div>
              <strong>5. 實拿金額：</strong>
              <div>
                貸款金額 - 總前置費用 = {formatCurrency(result.loanAmount)} - {formatCurrency(result.totalUpfrontFees)}{" "}
                = <strong>{formatCurrency(result.actualAmount)}</strong>
              </div>
            </div>
            <div>
              <strong>6. APR計算：</strong>
              <div>
                總成本 ÷ 貸款年期 ÷ 實拿金額 × 100% = <strong>{formatPercentage(result.apr)}</strong>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loan Type Information */}
        <Card>
          <CardHeader>
            <CardTitle>車貸種類說明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="p-3 bg-blue-50 rounded">
              <strong>新車貸款：</strong>利率約2.7%～16%，額度車價80%～100%
            </div>
            <div className="p-3 bg-green-50 rounded">
              <strong>中古車貸款：</strong>利率約3%～16%，額度車價70%～100%
            </div>
            <div className="p-3 bg-yellow-50 rounded">
              <strong>機車貸款：</strong>利率約5%～16%，額度依車價而定
            </div>
          </CardContent>
        </Card>

        {/* Bank Interest Rates Reference */}
        <Card>
          <CardHeader>
            <CardTitle>常見銀行車貸利率參考</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-medium text-blue-800">公股銀行</h4>
                <div className="space-y-1">
                  <div className="flex justify-between p-2 bg-blue-50 rounded">
                    <span>台灣銀行</span>
                    <span className="font-medium">2.88%～15.88%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-blue-50 rounded">
                    <span>土地銀行</span>
                    <span className="font-medium">2.7%～15.5%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-blue-50 rounded">
                    <span>合作金庫</span>
                    <span className="font-medium">2.75%～15.75%</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-green-800">民營銀行</h4>
                <div className="space-y-1">
                  <div className="flex justify-between p-2 bg-green-50 rounded">
                    <span>中國信託</span>
                    <span className="font-medium">2.99%～16%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-green-50 rounded">
                    <span>國泰世華</span>
                    <span className="font-medium">2.88%～15.88%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-green-50 rounded">
                    <span>富邦銀行</span>
                    <span className="font-medium">2.66%～15.99%</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-orange-800">融資公司</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="flex justify-between p-2 bg-orange-50 rounded text-sm">
                  <span>和潤企業</span>
                  <span className="font-medium">3.5%～16%</span>
                </div>
                <div className="flex justify-between p-2 bg-orange-50 rounded text-sm">
                  <span>中租控股</span>
                  <span className="font-medium">3.99%～15.99%</span>
                </div>
                <div className="flex justify-between p-2 bg-orange-50 rounded text-sm">
                  <span>裕融企業</span>
                  <span className="font-medium">3.88%～16%</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-gray-100 rounded">
              <div className="text-xs text-gray-600 space-y-1">
                <p><strong>註：</strong></p>
                <p>• 以上利率僅供參考，實際利率依個人信用狀況而定</p>
                <p>• 新車貸款利率通常較中古車優惠</p>
                <p>• 貸款額度越高、期間越長，利率可能較高</p>
                <p>• 建議多家比較，選擇最適合的方案</p>
                <p>• 資料更新日期：2024年，實際利率請洽各銀行</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interest Rate Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">一般年利率</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{formatPercentage(data.annualRate)}</div>
              <div className="text-xs text-gray-600 mt-1">僅計算利息成本</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">APR年化總成本率</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{formatPercentage(result.apr)}</div>
              <div className="text-xs text-gray-600 mt-1">包含所有費用成本</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="text-yellow-800 text-sm">
              <strong>重要提醒：</strong>APR能更真實反映貸款的實際成本，建議以APR作為比較不同貸款方案的依據。
            </div>
          </CardContent>
        </Card>

        {/* Interest Rate Stress Test */}
        <Card>
          <CardHeader>
            <CardTitle>利率壓力測試</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">利率變動</th>
                    <th className="text-left p-2">調整後利率</th>
                    <th className="text-left p-2">月付金</th>
                    <th className="text-left p-2">差額</th>
                  </tr>
                </thead>
                <tbody>
                  {stressTestRates.map((item, index) => (
                    <tr
                      key={index}
                      className={`border-b ${
                        item.change === 0 ? "bg-blue-100" : item.change > 0 ? "bg-red-50" : "bg-green-50"
                      }`}
                    >
                      <td className="p-2">
                        {item.change === 0 ? "當前" : `${item.change > 0 ? "+" : ""}${formatPercentage(item.change)}`}
                      </td>
                      <td className="p-2">{formatPercentage(item.rate)}</td>
                      <td className="p-2 font-medium">{formatCurrency(item.payment)}</td>
                      <td
                        className={`p-2 font-medium ${
                          item.difference === 0
                            ? "text-blue-600"
                            : item.difference > 0
                              ? "text-red-600"
                              : "text-green-600"
                        }`}
                      >
                        {item.difference === 0
                          ? "-"
                          : `${item.difference > 0 ? "+" : ""}${formatCurrency(item.difference)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Remaining Loan Balance Tracking */}
        <Card>
          <CardHeader>
            <CardTitle>剩餘貸款金額追蹤</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {[1, 2, 3, 5].map((year) => {
                const monthsPaid = year * 12
                if (monthsPaid >= totalMonths) return null
                
                const remainingBalance = calculateRemainingBalanceAtMonth(
                  result.loanAmount,
                  result.monthlyPayment,
                  monthlyRate,
                  monthsPaid,
                  data.repaymentMethod
                )
                
                return (
                  <div key={year} className="bg-gray-50 p-3 rounded">
                    <div className="text-gray-600">第{year}年後</div>
                    <div className="font-bold text-blue-600">{formatCurrency(remainingBalance)}</div>
                    <div className="text-xs text-gray-500">
                      已還{((result.loanAmount - remainingBalance) / result.loanAmount * 100).toFixed(1)}%
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded">
              <div className="text-sm text-blue-800">
                <strong>提醒：</strong>剩餘貸款金額會隨著每月還款逐漸減少，前期主要償還利息，後期主要償還本金。
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Payment Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>月付金拆解明細（前12個月）</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">期數</th>
                    <th className="text-left p-2">本金</th>
                    <th className="text-left p-2">利息</th>
                    <th className="text-left p-2">剩餘本金</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyBreakdown.map((item) => (
                    <tr key={item.month} className="border-b hover:bg-gray-50">
                      <td className="p-2 font-medium">第{item.month}期</td>
                      <td className="p-2 text-blue-600 font-medium">{formatCurrency(item.principal)}</td>
                      <td className="p-2 text-red-600 font-medium">{formatCurrency(item.interest)}</td>
                      <td className="p-2 text-gray-600">{formatCurrency(item.remainingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>本金合計（前12期）：</span>
                <span className="font-medium text-blue-600">
                  {formatCurrency(monthlyBreakdown.reduce((sum, item) => sum + item.principal, 0))}
                </span>
              </div>
              <div className="flex justify-between">
                <span>利息合計（前12期）：</span>
                <span className="font-medium text-red-600">
                  {formatCurrency(monthlyBreakdown.reduce((sum, item) => sum + item.interest, 0))}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Repayment Method Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-800">本息平均攤還</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div>
                <strong>優點：</strong>每月還款金額固定，便於規劃
              </div>
              <div>
                <strong>缺點：</strong>前期利息占比較高
              </div>
              <div>
                <strong>適合：</strong>收入穩定，偏好固定支出
              </div>
            </CardContent>
          </Card>
          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800">本金平均攤還</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div>
                <strong>優點：</strong>總利息較少，本金攤還較快
              </div>
              <div>
                <strong>缺點：</strong>初期月付金較高
              </div>
              <div>
                <strong>適合：</strong>資金充裕，希望節省利息
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
