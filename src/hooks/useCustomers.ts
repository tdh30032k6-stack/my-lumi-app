'use client';

import { useCallback, useEffect, useState } from 'react';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
}

interface UseCustomersResult {
  customers: Customer[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
}

const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'customer-1',
    name: 'Nguyễn Văn An',
    phone: '0901234567',
    address: '12 Nguyễn Trãi, Quận 1, TP.HCM',
    totalOrders: 4,
    totalSpent: 2450000,
  },
  {
    id: 'customer-2',
    name: 'Trần Thị Bình',
    phone: '0988888888',
    address: '88 Lê Lợi, Quận 3, TP.HCM',
    totalOrders: 2,
    totalSpent: 1290000,
  },
  {
    id: 'customer-3',
    name: 'Lê Minh Châu',
    phone: '0912345678',
    address: '45 Hai Bà Trưng, Hà Nội',
    totalOrders: 7,
    totalSpent: 5680000,
  },
];

function mockFetchCustomers(): Promise<unknown> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_CUSTOMERS), 800);
  });
}

function isCustomer(value: unknown): value is Customer {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.phone === 'string' &&
    typeof obj.address === 'string' &&
    typeof obj.totalOrders === 'number' &&
    typeof obj.totalSpent === 'number'
  );
}

function parseCustomers(data: unknown): Customer[] {
  if (!Array.isArray(data)) {
    throw new Error('Mock API trả về định dạng không hợp lệ.');
  }

  const customers = data.filter(isCustomer);
  if (customers.length !== data.length) {
    throw new Error('Mock API có bản ghi khách hàng không hợp lệ.');
  }

  return customers;
}

export function useCustomers(): UseCustomersResult {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchKey, setFetchKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const json = await mockFetchCustomers();
        const parsed = parseCustomers(json);

        if (!cancelled) {
          setCustomers(parsed);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Không thể tải dữ liệu mock.';
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [fetchKey]);

  const refetch = useCallback(() => setFetchKey((k) => k + 1), []);

  return { customers, isLoading, error, refetch, setCustomers };
}
