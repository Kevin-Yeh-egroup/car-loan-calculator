"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: number
  onChange: (value: number) => void
  showThousandSeparator?: boolean
}

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, value, onChange, showThousandSeparator = true, onFocus, onBlur, ...props }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(
      showThousandSeparator ? value.toLocaleString("zh-TW") : value.toString()
    )
    const [isFocused, setIsFocused] = React.useState(false)

    React.useEffect(() => {
      if (!isFocused) {
        setDisplayValue(
          showThousandSeparator ? value.toLocaleString("zh-TW") : value.toString()
        )
      }
    }, [value, showThousandSeparator, isFocused])

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true)
      // 聚焦時移除千分位符號，顯示純數字
      setDisplayValue(value.toString())
      
      // 如果值為0，選中所有文字
      if (value === 0) {
        setTimeout(() => e.target.select(), 0)
      }
      
      onFocus?.(e)
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false)
      // 失焦時恢復千分位符號顯示
      if (showThousandSeparator) {
        setDisplayValue(value.toLocaleString("zh-TW"))
      }
      
      onBlur?.(e)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value
      setDisplayValue(inputValue)
      
      // 移除千分位符號並轉換為數字
      const numericValue = inputValue.replace(/,/g, '')
      const parsedValue = numericValue === '' ? 0 : Number(numericValue)
      
      if (!isNaN(parsedValue)) {
        onChange(parsedValue)
      }
    }

    return (
      <Input
        {...props}
        ref={ref}
        className={cn(className)}
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
    )
  }
)

CurrencyInput.displayName = "CurrencyInput"

export { CurrencyInput }
