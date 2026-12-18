import { apiClient } from "./apiClient";

const unwrap = (response) => response?.data?.data ?? response?.data;

export const fetchCustomers = async () => unwrap(await apiClient.get("/customers"));
export const fetchCustomerStatement = async (id, params = {}) => unwrap(await apiClient.get(`/customers/${id}/statement`, { params }));
export const createCustomerPayment = async (id, payload) => unwrap(await apiClient.post(`/customers/${id}/payments`, payload));
export const createCustomer = async (payload) => unwrap(await apiClient.post("/customers", payload));
export const updateCustomer = async (id, payload) => unwrap(await apiClient.put(`/customers/${id}`, payload));
export const toggleCustomer = async (id) => unwrap(await apiClient.patch(`/customers/${id}/toggle-status`));

export const fetchSuppliers = async () => unwrap(await apiClient.get("/suppliers"));
export const fetchSupplierStatement = async (id, params = {}) => unwrap(await apiClient.get(`/suppliers/${id}/statement`, { params }));
export const createSupplierPayment = async (id, payload) => unwrap(await apiClient.post(`/suppliers/${id}/payments`, payload));
export const createSupplier = async (payload) => unwrap(await apiClient.post("/suppliers", payload));
export const updateSupplier = async (id, payload) => unwrap(await apiClient.put(`/suppliers/${id}`, payload));
export const toggleSupplier = async (id) => unwrap(await apiClient.patch(`/suppliers/${id}/toggle-status`));

export const fetchBankAccounts = async () => unwrap(await apiClient.get("/bank-accounts"));
export const fetchBankAccountStatement = async (id, params = {}) => unwrap(await apiClient.get(`/bank-accounts/${id}/statement`, { params }));
export const createBankAccount = async (payload) => unwrap(await apiClient.post("/bank-accounts", payload));
export const updateBankAccount = async (id, payload) => unwrap(await apiClient.put(`/bank-accounts/${id}`, payload));
export const toggleBankAccount = async (id) => unwrap(await apiClient.patch(`/bank-accounts/${id}/toggle-status`));

export const fetchBalanceEntries = async () => unwrap(await apiClient.get("/balance-entries"));
export const createBalanceEntry = async (payload) => unwrap(await apiClient.post("/balance-entries", payload));
export const deleteBalanceEntry = async (id) => unwrap(await apiClient.delete(`/balance-entries/${id}`));

export const fetchPayments = async (params = {}) => unwrap(await apiClient.get("/payments", { params }));
export const updatePayment = async (id, payload) => unwrap(await apiClient.put(`/party-payments/${id}`, payload));
export const deletePayment = async (id) => unwrap(await apiClient.delete(`/party-payments/${id}`));
export const updateInvoicePayment = async (id, payload) => unwrap(await apiClient.put(`/payments/${id}`, payload));
export const deleteInvoicePayment = async (id) => unwrap(await apiClient.delete(`/payments/${id}`));
export const fetchPaymentClearances = async (source, paymentId) => unwrap(await apiClient.get(`/payments/clearances/${source}/${paymentId}`));
export const createPaymentClearance = async (source, paymentId, payload) => unwrap(await apiClient.post(`/payments/clearances/${source}/${paymentId}`, payload));

export const fetchExpenses = async (params = {}) => unwrap(await apiClient.get("/expenses", { params }));
export const createExpense = async (payload) => unwrap(await apiClient.post("/expenses", payload));
export const updateExpense = async (id, payload) => unwrap(await apiClient.put(`/expenses/${id}`, payload));
export const removeExpense = async (id) => unwrap(await apiClient.delete(`/expenses/${id}`));

export const fetchPurchases = async () => unwrap(await apiClient.get("/purchases"));
export const fetchPurchase = async (id) => unwrap(await apiClient.get(`/purchases/${id}`));
export const createPurchase = async (payload) => unwrap(await apiClient.post("/purchases", payload));
export const updatePurchase = async (id, payload) => unwrap(await apiClient.put(`/purchases/${id}`, payload));
export const removePurchase = async (id) => unwrap(await apiClient.delete(`/purchases/${id}`));
export const fetchPurchaseArticleUsage = async (articleNo, purchaseNumber) => unwrap(await apiClient.get(`/purchases/articles/${encodeURIComponent(articleNo)}/usage`, { params: { purchase_number: purchaseNumber } }));

export const fetchInventory = async () => unwrap(await apiClient.get("/inventory"));
export const fetchInventoryMovements = async (articleNo, purchaseNumber) => unwrap(await apiClient.get(`/inventory/${encodeURIComponent(articleNo)}/movements`, { params: { purchase_number: purchaseNumber } }));
