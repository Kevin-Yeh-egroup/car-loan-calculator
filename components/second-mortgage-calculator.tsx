"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CurrencyInput } from "@/components/ui/currency-input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { SecondMortgageData } from "@/types/loan"
import { formatCurrency, formatPercentage } from "@/utils/calculations"

export default function SecondMortgageCalculator() {
  const [data, setData] = useState<SecondMortgageData>({
    monthlyPayment: 0,
    loanAmount: 0,
    processingFee: 0,
    appraisalFee: 0,
    cancellationFee: 0,
    penaltyFee: 0,
    insuranceFee: 0,
    loanStartDate: new Date().toISOString().split("T")[0],
    loanMonths: 36,
    existingLoanBalance: 0,
    repaymentMethod: "本息攤還",
    periodCalculationMethod: "manual", // manual 或 dateCalculated
  })

  const updateData = (field: keyof SecondMortgageData, value: any) => {
    setData({ ...data, [field]: value })
  }

  // 計算從借款日期到今天的月數
  const calculateMonthsFromDate = (startDate: string): number => {
    const start = new Date(startDate)
    const today = new Date()

    let months = (today.getFullYear() - start.getFullYear()) * 12
    months += today.getMonth() - start.getMonth()

    // 如果今天的日期小於開始日期的日期，減去一個月
    if (today.getDate() < start.getDate()) {
      months--
    }

    return Math.max(1, months) // 至少1個月
  }

  // 根據期數計算方式決定實際使用的期數
  const actualLoanMonths =
    data.periodCalculationMethod === "dateCalculated" ? calculateMonthsFromDate(data.loanStartDate) : data.loanMonths

  // 根據借款金額調整可選期數
  const getAvailableMonths = (loanAmount: number) => {
    if (loanAmount <= 300000) {
      return Array.from({ length: 36 }, (_, i) => i + 1) // 1-36個月
    } else if (loanAmount <= 600000) {
      return Array.from({ length: 48 }, (_, i) => i + 1) // 1-48個月
    } else {
      return Array.from({ length: 60 }, (_, i) => i + 1) // 1-60個月
    }
  }

  const availableMonths = getAvailableMonths(data.loanAmount)

  // 確保當前選擇的期數在可用範圍內（僅在手動選擇模式下）
  useEffect(() => {
    if (data.periodCalculationMethod === "manual" && !availableMonths.includes(data.loanMonths)) {
      updateData("loanMonths", Math.min(data.loanMonths, Math.max(...availableMonths)))
    }
  }, [data.loanAmount, data.loanMonths, availableMonths, data.periodCalculationMethod])

  // Second mortgage calculations
  const totalFees = Math.ceil(
    data.processingFee + data.appraisalFee + data.cancellationFee + data.penaltyFee + data.insuranceFee,
  )
  const actualLoanAmount = Math.ceil(data.loanAmount - totalFees) // 實拿貸款金額
  const actualCashAmount = Math.ceil(actualLoanAmount - data.existingLoanBalance) // 實拿現金金額

  const totalPayment = Math.ceil(data.monthlyPayment * actualLoanMonths)

  // 根據還款方式計算不同的利息成本
  const interestCostByMethod = {
    本息攤還: 0,
    只還息: 0,
    只還本金: 0,
  }

  if (data.repaymentMethod === "本息攤還") {
    interestCostByMethod.本息攤還 = Math.ceil(totalPayment - actualLoanAmount)
    interestCostByMethod.只還息 = Math.ceil(totalPayment)
    interestCostByMethod.只還本金 = 0
  } else if (data.repaymentMethod === "只還息") {
    interestCostByMethod.本息攤還 = Math.ceil(totalPayment - actualLoanAmount)
    interestCostByMethod.只還息 = Math.ceil(totalPayment)
    interestCostByMethod.只還本金 = 0
  } else {
    // 只還本金
    interestCostByMethod.本息攤還 = Math.ceil(totalPayment - actualLoanAmount)
    interestCostByMethod.只還息 = Math.ceil(totalPayment)
    interestCostByMethod.只還本金 = 0
  }

  const currentInterestCost = interestCostByMethod[data.repaymentMethod as keyof typeof interestCostByMethod]
  const totalCost = Math.ceil(currentInterestCost + totalFees)

  // APR calculation
  const loanYears = actualLoanMonths / 12
  const averageAnnualCost = totalCost / loanYears
  const apr = actualLoanAmount > 0 ? Math.max(0, (averageAnnualCost / actualLoanAmount) * 100) : 0

  const repaymentMethods = ["本息攤還", "只還息", "只還本金"]
  const periodCalculationMethods = [
    { value: "manual", label: "手動選擇期數" },
    { value: "dateCalculated", label: "借款日期推論" },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>貸款基本資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="loanAmount">借款金額</Label>
              <CurrencyInput
                value={data.loanAmount}
                onChange={(value) => updateData("loanAmount", value)}
              />
            </div>

            <div>
              <Label htmlFor="periodCalculationMethod">期數計算方式</Label>
              <Select
                value={data.periodCalculationMethod}
                onValueChange={(value) => updateData("periodCalculationMethod", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {periodCalculationMethods.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="text-xs text-gray-500 mt-1">
                選擇「手動選擇期數」可自行設定貸款期數；選擇「借款日期推論」將根據借款日期至今計算期數
              </div>
            </div>

            {data.periodCalculationMethod === "manual" ? (
              <div>
                <Label htmlFor="loanMonths">貸款期數（月）</Label>
                <Select
                  value={data.loanMonths.toString()}
                  onValueChange={(value) => updateData("loanMonths", Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {availableMonths.map((month) => (
                      <SelectItem key={month} value={month.toString()}>
                        {month}個月
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="text-xs text-gray-500 mt-1">
                  {data.loanAmount <= 300000 && "小額貸款：最長36個月"}
                  {data.loanAmount > 300000 && data.loanAmount <= 600000 && "中額貸款：最長48個月"}
                  {data.loanAmount > 600000 && "大額貸款：最長60個月"}
                </div>
              </div>
            ) : (
              <div>
                <Label htmlFor="loanStartDate">借款開始日期</Label>
                <Input
                  type="date"
                  value={data.loanStartDate}
                  onChange={(e) => updateData("loanStartDate", e.target.value)}
                />
                <div className="text-xs text-gray-500 mt-1">
                  系統將自動計算從借款日期至今的期數：<strong>{actualLoanMonths}個月</strong>
                </div>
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

            <div>
              <Label htmlFor="monthlyPayment">每月繳款金額</Label>
              <CurrencyInput
                value={data.monthlyPayment}
                onChange={(value) => updateData("monthlyPayment", value)}
              />
            </div>

            <div>
              <Label htmlFor="existingLoanBalance">原有貸款餘額</Label>
              <CurrencyInput
                value={data.existingLoanBalance}
                onChange={(value) => updateData("existingLoanBalance", value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>相關費用</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="processingFee">手續費</Label>
              <CurrencyInput
                value={data.processingFee}
                onChange={(value) => updateData("processingFee", value)}
                placeholder="通常為貸款金額的1-3%"
              />
              <div className="text-xs text-gray-500 mt-1">
                通常為貸款金額的1-3%（約{formatCurrency(data.loanAmount * 0.02)}）
              </div>
            </div>

            <div>
              <Label htmlFor="appraisalFee">鑑價費</Label>
              <CurrencyInput
                value={data.appraisalFee}
                onChange={(value) => updateData("appraisalFee", value)}
                placeholder="通常為3,000-8,000元"
              />
              <div className="text-xs text-gray-500 mt-1">通常為3,000-8,000元</div>
            </div>

            <div>
              <Label htmlFor="cancellationFee">塗銷費</Label>
              <CurrencyInput
                value={data.cancellationFee}
                onChange={(value) => updateData("cancellationFee", value)}
                placeholder="通常為1,000-3,000元"
              />
              <div className="text-xs text-gray-500 mt-1">清償原有貸款的抵押權登記費用，通常為1,000-3,000元</div>
            </div>

            <div>
              <Label htmlFor="insuranceFee">保險費</Label>
              <CurrencyInput
                value={data.insuranceFee}
                onChange={(value) => updateData("insuranceFee", value)}
                placeholder="通常為5,000-20,000元"
              />
              <div className="text-xs text-gray-500 mt-1">車體險、竊盜險等，通常為5,000-20,000元</div>
            </div>

            <div>
              <Label htmlFor="penaltyFee">違約金</Label>
              <CurrencyInput
                value={data.penaltyFee}
                onChange={(value) => updateData("penaltyFee", value)}
                placeholder="通常為貸款金額的1-2%"
              />
              <div className="text-xs text-gray-500 mt-1">提前清償或逾期違約金，通常為貸款金額的1-2%</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">貸款期間資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>期數計算方式：</span>
              <span className="font-medium">{data.periodCalculationMethod === "manual" ? "手動選擇" : "日期推論"}</span>
            </div>
            {data.periodCalculationMethod === "dateCalculated" && (
              <div className="flex justify-between">
                <span>借款開始日期：</span>
                <span className="font-medium">{new Date(data.loanStartDate).toLocaleDateString("zh-TW")}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>實際貸款期數：</span>
              <span className="font-medium text-blue-600">{actualLoanMonths}個月</span>
            </div>
            <div className="flex justify-between">
              <span>貸款年期：</span>
              <span className="font-medium">{(actualLoanMonths / 12).toFixed(1)}年</span>
            </div>
            {data.periodCalculationMethod === "dateCalculated" && (
              <div className="flex justify-between">
                <span>計算至今日：</span>
                <span className="font-medium">{new Date().toLocaleDateString("zh-TW")}</span>
              </div>
            )}
            {data.periodCalculationMethod === "manual" && (
              <div className="flex justify-between">
                <span>預計結清日期：</span>
                <span className="font-medium">
                  {new Date(
                    new Date(data.loanStartDate).setMonth(new Date(data.loanStartDate).getMonth() + data.loanMonths),
                  ).toLocaleDateString("zh-TW")}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">車輛增貸試算結果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.loanAmount === 0 && data.monthlyPayment === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-500 text-lg mb-2">請輸入增貸資料</div>
                <div className="text-gray-400 text-sm">
                  填寫借款金額和每月繳款金額等資訊，即可開始計算
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span>借款金額：</span>
                  <span className="font-bold text-blue-600">{formatCurrency(data.loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>每月繳款：</span>
                  <span className="font-bold text-xl text-green-600">{formatCurrency(data.monthlyPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span>實際期數：</span>
                  <span className="font-bold text-blue-600">{actualLoanMonths}個月</span>
                </div>
                <div className="flex justify-between">
                  <span>總繳款金額：</span>
                  <span className="font-bold text-blue-600">{formatCurrency(totalPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span>總相關費用：</span>
                  <span className="text-gray-600">{formatCurrency(totalFees)}</span>
                </div>
                <div className="flex justify-between">
                  <span>實拿貸款金額：</span>
                  <span className="font-bold text-xl text-purple-600">{formatCurrency(actualLoanAmount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>年化總成本率(APR)：</span>
                  <span className="font-bold text-2xl text-red-600">{formatPercentage(apr)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>實拿現金金額：</span>
                  <span className="font-bold text-2xl text-green-600">{formatCurrency(actualCashAmount)}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 還款方式比較 */}
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">還款方式利息成本比較</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div
              className={`flex justify-between p-2 rounded ${data.repaymentMethod === "本息攤還" ? "bg-blue-100 border border-blue-300" : "bg-white"}`}
            >
              <span>本息攤還：</span>
              <span className="font-bold text-blue-600">{formatCurrency(interestCostByMethod.本息攤還)}</span>
            </div>
            <div
              className={`flex justify-between p-2 rounded ${data.repaymentMethod === "只還息" ? "bg-blue-100 border border-blue-300" : "bg-white"}`}
            >
              <span>只還息：</span>
              <span className="font-bold text-orange-600">{formatCurrency(interestCostByMethod.只還息)}</span>
            </div>
            <div
              className={`flex justify-between p-2 rounded ${data.repaymentMethod === "只還本金" ? "bg-blue-100 border border-blue-300" : "bg-white"}`}
            >
              <span>只還本金：</span>
              <span className="font-bold text-green-600">{formatCurrency(interestCostByMethod.只還本金)}</span>
            </div>
            <div className="text-xs text-gray-600 mt-2">
              * 當前選擇：{data.repaymentMethod}
              <br />* 藍色框為當前選擇的還款方式
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">計算公式說明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <strong>1. 實際期數計算：</strong>
              {data.periodCalculationMethod === "manual" ? (
                <div>
                  手動選擇期數 = <strong>{actualLoanMonths}個月</strong>
                </div>
              ) : (
                <div>
                  借款日期至今推論 = 從{new Date(data.loanStartDate).toLocaleDateString("zh-TW")}至今 ={" "}
                  <strong>{actualLoanMonths}個月</strong>
                </div>
              )}
            </div>
            <div>
              <strong>2. 總相關費用：</strong>
              <div>手續費 + 鑑價費 + 塗銷費 + 保險費 + 違約金</div>
              <div>
                = {formatCurrency(data.processingFee)} + {formatCurrency(data.appraisalFee)} +{" "}
                {formatCurrency(data.cancellationFee)} + {formatCurrency(data.insuranceFee)} +{" "}
                {formatCurrency(data.penaltyFee)}
              </div>
              <div>
                = <strong>{formatCurrency(totalFees)}</strong>
              </div>
            </div>
            <div>
              <strong>3. 總繳款金額：</strong>
              <div>
                每月繳款 × 實際期數 = {formatCurrency(data.monthlyPayment)} × {actualLoanMonths} ={" "}
                <strong>{formatCurrency(totalPayment)}</strong>
              </div>
            </div>
            <div>
              <strong>4. 利息成本計算（{data.repaymentMethod}）：</strong>
              {data.repaymentMethod === "本息攤還" && (
                <div>
                  每期應繳費用 × 總期數 - 實拿金額 = {formatCurrency(data.monthlyPayment)} × {actualLoanMonths} -{" "}
                  {formatCurrency(actualLoanAmount)} = <strong>{formatCurrency(currentInterestCost)}</strong>
                </div>
              )}
              {data.repaymentMethod === "只還息" && (
                <div>
                  每期應繳費用 × 總期數 = {formatCurrency(data.monthlyPayment)} × {actualLoanMonths} ={" "}
                  <strong>{formatCurrency(currentInterestCost)}</strong>
                </div>
              )}
              {data.repaymentMethod === "只還本金" && (
                <div>
                  只還本金無利息成本 = <strong>{formatCurrency(currentInterestCost)}</strong>
                </div>
              )}
            </div>
            <div>
              <strong>5. 實拿貸款金額：</strong>
              <div>
                借款金額 - 總相關費用 = {formatCurrency(data.loanAmount)} - {formatCurrency(totalFees)} ={" "}
                <strong>{formatCurrency(actualLoanAmount)}</strong>
              </div>
            </div>
            <div>
              <strong>6. 總成本計算：</strong>
              <div>
                利息成本 + 總相關費用 = {formatCurrency(currentInterestCost)} + {formatCurrency(totalFees)} ={" "}
                <strong>{formatCurrency(totalCost)}</strong>
              </div>
            </div>
            <div>
              <strong>7. APR計算：</strong>
              <div>
                總成本 ÷ 貸款年期 ÷ 實拿貸款金額 × 100% = <strong>{formatPercentage(apr)}</strong>
              </div>
              <div className="text-xs text-gray-500 mt-1">* APR最低值為0%，不會出現負值</div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>費用明細</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>手續費：</span>
                <span className="font-medium">{formatCurrency(data.processingFee)}</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>鑑價費：</span>
                <span className="font-medium">{formatCurrency(data.appraisalFee)}</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>塗銷費：</span>
                <span className="font-medium">{formatCurrency(data.cancellationFee)}</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>保險費：</span>
                <span className="font-medium">{formatCurrency(data.insuranceFee)}</span>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded">
                <span>違約金：</span>
                <span className="font-medium">{formatCurrency(data.penaltyFee)}</span>
              </div>
              <div className="flex justify-between p-2 bg-blue-100 rounded font-bold">
                <span>費用小計：</span>
                <span>{formatCurrency(totalFees)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="text-yellow-800 text-sm">
              <strong>重要提醒：</strong>車輛增貸是利用現有車輛的殘值進行借款，通常利率較高且風險較大，請確實評估還款能力，並比較其他融資方案。
            </div>
          </CardContent>
        </Card>

        {/* Risk Warning */}
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">風險提醒</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-red-800">
            <div>• 車輛作為擔保品，無法按時還款可能面臨車輛被拍賣</div>
            <div>• 需清償原有貸款，確保有足夠資金來源</div>
            <div>• 塗銷費用為清償原貸款必要支出</div>
            <div>• 違約金可能因提前清償或逾期而產生</div>
            <div>• 保險費為保護擔保品價值的必要支出</div>
            <div>• 建議優先考慮其他低成本融資方案</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
