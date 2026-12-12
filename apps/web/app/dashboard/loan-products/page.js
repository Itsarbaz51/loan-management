
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Power,
  Package,
  Wallet,
  CarFront,
  Users,
  IndianRupee,
  CalendarDays,
  Percent,
  Eye,
  Filter,
  X,
} from 'lucide-react';

import { api } from '@/lib/api';

import Button from '@/components/ui/Button';
import Card, {
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';

const currency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

const loanTypeLabels = {
  PERSONAL: 'Personal Loan',
  VEHICLE: 'Vehicle Loan',
  GROUP: 'Group Loan',
};

const loanTypeStyles = {
  PERSONAL: 'bg-primary/10 text-primary',
  VEHICLE: 'bg-accent text-accent-foreground',
  GROUP: 'bg-secondary text-secondary-foreground',
};

export default function LoanProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [loanType, setLoanType] = useState('');
  const [status, setStatus] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const fetchProducts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const result = await api('/loan-products');

      const productList = Array.isArray(result?.data)
        ? result.data
        : [];

      setProducts(productList);
    } catch (err) {
      setError(err.message || 'Unable to fetch loan products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        product.productName?.toLowerCase().includes(searchValue) ||
        product.productCode?.toLowerCase().includes(searchValue);

      const matchesType =
        !loanType || product.loanType === loanType;

      const matchesStatus =
        status === ''
          ? true
          : product.isActive === (status === 'active');

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [products, search, loanType, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, loanType, status]);

  const summary = useMemo(() => {
    return {
      total: products.length,
      active: products.filter((item) => item.isActive).length,
      inactive: products.filter((item) => !item.isActive).length,
      personal: products.filter((item) => item.loanType === 'PERSONAL').length,
      vehicle: products.filter((item) => item.loanType === 'VEHICLE').length,
      group: products.filter((item) => item.loanType === 'GROUP').length,
    };
  }, [products]);

  const handleStatusChange = async () => {
    if (!selectedProduct) return;

    try {
      setStatusLoading(true);

      const nextStatus = !selectedProduct.isActive;

      const result = await api(
        `/loan-products/${selectedProduct._id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      const updatedProduct = result?.data;

      setProducts((previous) =>
        previous.map((product) =>
          product._id === selectedProduct._id
            ? updatedProduct || {
                ...product,
                isActive: nextStatus,
              }
            : product
        )
      );

      setSelectedProduct(null);
    } catch (err) {
      setError(err.message || 'Unable to update product status');
      setSelectedProduct(null);
    } finally {
      setStatusLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setLoanType('');
    setStatus('');
  };

  const hasFilters = search || loanType || status;

  const stats = [
    {
      title: 'Total Products',
      value: summary.total,
      icon: Package,
      iconStyle: 'bg-primary/10 text-primary',
      description: 'All configured products',
    },
    {
      title: 'Active Products',
      value: summary.active,
      icon: Wallet,
      iconStyle: 'bg-accent text-accent-foreground',
      description: 'Available for applications',
    },
    {
      title: 'Inactive Products',
      value: summary.inactive,
      icon: Power,
      iconStyle: 'bg-destructive/10 text-destructive',
      description: 'Currently disabled',
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-foreground">Loan Products</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Loan Products
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage personal, vehicle and group loan products.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => fetchProducts(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </Button>

          <Button onClick={() => router.push('/dashboard/loan-products/create')}>
            <Plus size={17} />
            Add Loan Product
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.title}
                  </p>

                  <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                    {loading ? '—' : item.value}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${item.iconStyle}`}>
                  <Icon size={23} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Loan Type Overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="overflow-hidden">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <IndianRupee size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Personal Loans
              </p>
              <p className="text-xl font-bold text-foreground">
                {loading ? '—' : summary.personal}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <CarFront size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Vehicle Loans
              </p>
              <p className="text-xl font-bold text-foreground">
                {loading ? '—' : summary.vehicle}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Group Loans (JLG)
              </p>
              <p className="text-xl font-bold text-foreground">
                {loading ? '—' : summary.group}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Product Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <CardTitle>All Loan Products</CardTitle>
              <CardDescription className="mt-1">
                View and manage all configured loan schemes.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
                {filteredProducts.length} Products
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          {/* Filters */}
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                placeholder="Search product name or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select
              value={loanType}
              onChange={(e) => setLoanType(e.target.value)}
              options={[
                { value: 'PERSONAL', label: 'Personal Loan' },
                { value: 'VEHICLE', label: 'Vehicle Loan' },
                { value: 'GROUP', label: 'Group Loan (JLG)' },
              ]}
              placeholder="All Loan Types"
            />

            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
              placeholder="All Statuses"
            />
          </div>

          {hasFilters && (
            <div className="mb-4 flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
              >
                <X size={14} />
                Clear filters
              </Button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Spinner size="lg" />
                <p className="text-sm text-muted-foreground">
                  Loading loan products...
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-muted/60">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <th className="px-4 py-4">Product</th>
                      <th className="px-4 py-4">Loan Type</th>
                      <th className="px-4 py-4">Loan Amount</th>
                      <th className="px-4 py-4">Interest</th>
                      <th className="px-4 py-4">Tenure</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {paginatedProducts.map((product) => (
                      <tr
                        key={product._id}
                        className="transition-colors hover:bg-accent/30"
                      >
                        <td className="px-4 py-4">
                          <div className="font-semibold text-foreground">
                            {product.productName}
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {product.productCode}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${loanTypeStyles[product.loanType] || 'bg-muted text-muted-foreground'}`}>
                            {loanTypeLabels[product.loanType] || product.loanType}
                          </span>

                          {product.loanType === 'GROUP' && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              Joint Liability
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-sm font-semibold text-foreground">
                            {currency(product.minLoanAmount)}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            to {currency(product.maxLoanAmount)}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-sm font-semibold text-foreground">
                            {product.interestRate}%
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.interestType}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-sm font-medium text-foreground">
                            {product.minTenure} - {product.maxTenure}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.tenureUnit || 'MONTH'}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                            product.isActive
                              ? 'bg-primary/10 text-primary'
                              : 'bg-destructive/10 text-destructive'
                          }`}>
                            <span className={`size-1.5 rounded-full ${
                              product.isActive ? 'bg-primary' : 'bg-destructive'
                            }`} />
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="View details"
                              onClick={() =>
                                router.push(
                                  `/dashboard/loan-products/${product._id}`
                                )
                              }
                            >
                              <Eye size={17} />
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              title="Edit product"
                              onClick={() =>
                                router.push(
                                  `/dashboard/loan-products/${product._id}/edit`
                                )
                              }
                            >
                              <Pencil size={17} />
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              title={
                                product.isActive
                                  ? 'Deactivate product'
                                  : 'Activate product'
                              }
                              className={
                                product.isActive
                                  ? 'text-destructive hover:text-destructive'
                                  : 'text-primary hover:text-primary'
                              }
                              onClick={() => setSelectedProduct(product)}
                            >
                              <Power size={17} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {paginatedProducts.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-16 text-center">
                          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                            <Package size={26} />
                          </div>

                          <h3 className="mt-4 font-semibold text-foreground">
                            No loan products found
                          </h3>

                          <p className="mt-1 text-sm text-muted-foreground">
                            {hasFilters
                              ? 'Try changing your search or filters.'
                              : 'Start by creating your first loan product.'}
                          </p>

                          {hasFilters ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-4"
                              onClick={clearFilters}
                            >
                              Clear filters
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="mt-4"
                              onClick={() =>
                                router.push('/dashboard/loan-products/create')
                              }
                            >
                              <Plus size={15} />
                              Create Product
                            </Button>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {filteredProducts.length > 0 && (
                <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
                  <p className="text-xs text-muted-foreground">
                    Showing{' '}
                    {(currentPage - 1) * pageSize + 1}
                    {' '}to{' '}
                    {Math.min(currentPage * pageSize, filteredProducts.length)}
                    {' '}of {filteredProducts.length} products
                  </p>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                    >
                      Previous
                    </Button>

                    <span className="px-2 text-sm font-medium text-foreground">
                      {currentPage} / {totalPages}
                    </span>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Activate / Deactivate Modal */}
      <Modal
        open={!!selectedProduct}
        onClose={() => {
          if (!statusLoading) setSelectedProduct(null);
        }}
        title={
          selectedProduct?.isActive
            ? 'Deactivate Loan Product'
            : 'Activate Loan Product'
        }
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setSelectedProduct(null)}
              disabled={statusLoading}
            >
              Cancel
            </Button>

            <Button
              variant={selectedProduct?.isActive ? 'destructive' : 'primary'}
              loading={statusLoading}
              onClick={handleStatusChange}
            >
              {selectedProduct?.isActive ? 'Deactivate' : 'Activate'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-foreground">
            <Power size={23} />
          </div>

          <p className="text-sm text-muted-foreground">
            Are you sure you want to{' '}
            <strong className="text-foreground">
              {selectedProduct?.isActive ? 'deactivate' : 'activate'}
            </strong>{' '}
            this loan product?
          </p>

          {selectedProduct && (
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="font-semibold text-foreground">
                {selectedProduct.productName}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedProduct.productCode} ·{' '}
                {loanTypeLabels[selectedProduct.loanType]}
              </p>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            {selectedProduct?.isActive
              ? 'Deactivated products should not be available for new loan applications.'
              : 'This product will become available for new loan applications.'}
          </p>
        </div>
      </Modal>
    </div>
  );
}
