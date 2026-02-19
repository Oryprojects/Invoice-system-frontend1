/**
 * Country preference service for persisting user's country selection
 */

export type Country = 'india' | 'japan';

const COUNTRY_PREFERENCE_KEY = 'userCountryPreference';

/**
 * Get stored country preference from localStorage
 * Defaults to 'india' if not set
 */
export const getCountryPreference = (): Country => {
    const stored = localStorage.getItem(COUNTRY_PREFERENCE_KEY);
    if (stored === 'india' || stored === 'japan') {
        return stored;
    }
    return 'india'; // Default to India
};

/**
 * Save country preference to localStorage
 */
export const setCountryPreference = (country: Country): void => {
    localStorage.setItem(COUNTRY_PREFERENCE_KEY, country);
};

/**
 * Tax calculation utilities based on country
 */
export interface TaxCalculationResult {
    subTotal: number;
    taxAmount: number;
    grandTotal: number;
    cgstRate?: number;
    sgstRate?: number;
    cgstAmount?: number;
    sgstAmount?: number;
    consumptionTaxRate?: number;
    consumptionTaxAmount?: number;
}

/**
 * Calculate tax based on country
 * @param subTotal - Subtotal amount
 * @param taxRate - Tax rate percentage
 * @param country - Country ('india' or 'japan')
 */
export const calculateTax = (
    subTotal: number,
    taxRate: number = 0,
    country: Country = 'india',
    cgstRateManual?: number,
    sgstRateManual?: number
): TaxCalculationResult => {
    // Ensure numeric types (defensive against string inputs)
    const safeSubTotal = Number(subTotal) || 0;
    const safeTaxRate = Number(taxRate) || 0;
    const safeCgstRate = cgstRateManual !== undefined ? Number(cgstRateManual) : undefined;
    const safeSgstRate = sgstRateManual !== undefined ? Number(sgstRateManual) : undefined;

    if (country === 'japan') {
        const consumptionTaxRate = safeTaxRate;
        const consumptionTaxAmount = safeSubTotal * (consumptionTaxRate / 100);
        const grandTotal = safeSubTotal + consumptionTaxAmount;

        return {
            subTotal: safeSubTotal,
            taxAmount: consumptionTaxAmount,
            grandTotal,
            consumptionTaxRate,
            consumptionTaxAmount,
        };
    } else {
        // India: CGST + SGST
        // Use manual rates if provided, otherwise split taxRate
        const cgstRate = safeCgstRate !== undefined ? safeCgstRate : safeTaxRate / 2;
        const sgstRate = safeSgstRate !== undefined ? safeSgstRate : safeTaxRate / 2;

        const cgstAmount = safeSubTotal * (cgstRate / 100);
        const sgstAmount = safeSubTotal * (sgstRate / 100);
        const grandTotal = safeSubTotal + cgstAmount + sgstAmount;

        return {
            subTotal: safeSubTotal,
            taxAmount: cgstAmount + sgstAmount,
            grandTotal,
            cgstRate,
            sgstRate,
            cgstAmount,
            sgstAmount,
        };
    }
};

/**
 * Get currency symbol based on country
 */
export const getCurrencySymbol = (country: Country = 'india'): string => {
    return country === 'japan' ? '¥' : '₹';
};

/**
 * Format amount with currency symbol
 */
export const formatCurrency = (amount: number, country: Country = 'india', showDecimals: boolean = true, includeSymbol: boolean = true): string => {
    const symbol = getCurrencySymbol(country);

    let formattedNumber = '';
    if (country === 'japan') {
        // Japan: Allow up to 2 decimals if needed
        formattedNumber = amount.toLocaleString('ja-JP', {
            minimumFractionDigits: showDecimals ? 0 : 0,
            maximumFractionDigits: showDecimals ? 2 : 0
        });
    } else {
        // India: 2 decimals by default
        formattedNumber = amount.toLocaleString('en-IN', {
            minimumFractionDigits: showDecimals ? 2 : 0,
            maximumFractionDigits: showDecimals ? 2 : 0
        });
    }

    return includeSymbol ? `${symbol}${formattedNumber}` : formattedNumber;
};

