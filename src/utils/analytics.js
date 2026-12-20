export function generateAnalytics(data) {
  const emptyResult = {
    totalRevenue: 0,
    totalOrders: 0,
    totalUnits: 0,
    totalCustomers: 0,
    totalProducts: 0,
    averageOrderValue: 0,
    monthlyRevenue: [],
    countryRevenue: [],
    productRevenue: [],
    customerRevenue: [],
    recentTransactions: [],
  };

  if (!Array.isArray(data) || data.length === 0) {
    return emptyResult;
  }

  let totalRevenue = 0;
  let totalUnits = 0;

  const orders = new Set();
  const customers = new Map();
  const products = new Map();
  const countries = new Map();
  const monthly = new Map();

  // Keep only the 10 most recent transactions.
  const recentTransactions = [];

  for (const row of data) {
    const revenue = Number(row.revenue) || 0;
    const quantity = Number(row.quantity) || 0;

    totalRevenue += revenue;
    totalUnits += quantity;

    // Order aggregation
    orders.add(row.invoiceNo);

    // Customer aggregation
    if (
      row.customerID !== null &&
      row.customerID !== undefined &&
      String(row.customerID).trim() !== ""
    ) {
      const customerID = String(row.customerID);

      let customer = customers.get(customerID);

      if (!customer) {
        customer = {
          customerID,
          revenue: 0,
          orders: new Set(),
          units: 0,
        };

        customers.set(customerID, customer);
      }

      customer.revenue += revenue;
      customer.orders.add(row.invoiceNo);
      customer.units += quantity;
    }

    // Product aggregation
    const stockCode = row.stockCode;

    let product = products.get(stockCode);

    if (!product) {
      product = {
        stockCode,
        description: row.description,
        revenue: 0,
        quantity: 0,
      };

      products.set(stockCode, product);
    }

    product.revenue += revenue;
    product.quantity += quantity;

    // Country aggregation
    const countryName = row.country || "Unknown";

    countries.set(
      countryName,
      (countries.get(countryName) || 0) + revenue
    );

    // Monthly revenue aggregation
    const date = new Date(row.invoiceDate);

    if (!Number.isNaN(date.getTime())) {
      const monthKey =
        `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`;

      monthly.set(
        monthKey,
        (monthly.get(monthKey) || 0) + revenue
      );

      // Maintain only latest 10 transactions.
      const transaction = {
        invoiceNo: row.invoiceNo,
        date,
        description: row.description,
        country: countryName,
        revenue,
      };

      if (recentTransactions.length < 10) {
        recentTransactions.push(transaction);

        recentTransactions.sort(
          (a, b) => b.date.getTime() - a.date.getTime()
        );
      } else {
        const oldestTransaction =
          recentTransactions[recentTransactions.length - 1];

        if (
          date.getTime() > oldestTransaction.date.getTime()
        ) {
          recentTransactions[recentTransactions.length - 1] =
            transaction;

          recentTransactions.sort(
            (a, b) => b.date.getTime() - a.date.getTime()
          );
        }
      }
    }
  }

  // Customer results
  const customerRevenue = Array.from(customers.values())
    .map((customer) => ({
      customerID: customer.customerID,
      revenue: customer.revenue,
      orders: customer.orders.size,
      units: customer.units,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Product results
  const productRevenue = Array.from(products.values())
    .map((product) => ({
      ...product,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Country results
  const countryRevenue = Array.from(countries.entries())
    .map(([country, revenue]) => ({
      country,
      revenue,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Monthly results
  const monthlyRevenue = Array.from(monthly.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, revenue]) => ({
      month,
      revenue,
    }));

  return {
    totalRevenue,
    totalOrders: orders.size,
    totalUnits,
    totalCustomers: customers.size,
    totalProducts: products.size,

    averageOrderValue:
      orders.size > 0
        ? totalRevenue / orders.size
        : 0,

    monthlyRevenue,
    countryRevenue,
    productRevenue,
    customerRevenue,
    recentTransactions,
  };
}