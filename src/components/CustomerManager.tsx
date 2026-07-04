'use client';

import { useEffect, useRef, useState } from 'react';
import { useCustomers } from '@/hooks/useCustomers';
import type { Customer } from '@/hooks/useCustomers';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CustomerFormData {
  name: string;
  phone: string;
  address: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  address?: string;
}

type ModalMode = 'create' | 'edit';
type CommentStatus = 'matched' | 'new';

interface LivestreamComment {
  id: string;
  username: string;
  content: string;
  timestamp: string;
  status: CommentStatus;
  phone?: string;
  matchedCustomerName?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

const PHONE_REGEX = /^(0|\+84)[3-9][0-9]{8}$/;
const PHONE_IN_TEXT_REGEX = /(0|\+84)[3-9][0-9]{8}/;
const MOCK_LIVESTREAM_COMMENTS = [
  { username: 'Nguyễn Văn An', content: 'Chốt đơn 0901234567 mã A1' },
  { username: 'Khách lạ', content: 'Mã A1 - 0977777777 ship Hà Nội' },
  { username: 'Trần Thị Bình', content: 'Lấy thêm 1 set nha 0988888888' },
  { username: 'Minh Store', content: 'Còn màu xanh không shop?' },
  { username: 'Lê Minh Châu', content: 'Chốt 2 sản phẩm 0912345678' },
] as const;

function extractPhone(content: string): string | undefined {
  return content.match(PHONE_IN_TEXT_REGEX)?.[0];
}

function validateForm(data: CustomerFormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) {
    errors.name = 'Tên khách hàng không được để trống.';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Tên phải có ít nhất 2 ký tự.';
  }
  if (!data.phone.trim()) {
    errors.phone = 'Số điện thoại không được để trống.';
  } else if (!PHONE_REGEX.test(data.phone.trim())) {
    errors.phone = 'Số điện thoại không hợp lệ (VD: 0901234567).';
  }
  if (!data.address.trim()) {
    errors.address = 'Địa chỉ không được để trống.';
  }
  return errors;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-gray-500 text-sm">Đang tải danh sách khách hàng…</p>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
      <div>
        <p className="text-gray-700 font-medium">Chưa có khách hàng nào</p>
        <p className="text-gray-400 text-sm mt-1">Thêm khách hàng đầu tiên để bắt đầu.</p>
      </div>
      <button
        onClick={onAdd}
        className="mt-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        + Thêm khách hàng
      </button>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
        <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      </div>
      <div>
        <p className="text-gray-700 font-medium">Không thể tải dữ liệu</p>
        <p className="text-gray-400 text-sm mt-1 max-w-xs">{message}</p>
      </div>
      <button
        onClick={onRetry}
        className="mt-2 px-5 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
      >
        Thử lại
      </button>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  type?: string;
}

function FormField({ label, value, onChange, error, placeholder, type = 'text' }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`px-3 py-2 border rounded-lg text-sm outline-none transition-colors
          ${error
            ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-1 focus:ring-red-500'
            : 'border-gray-300 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
          }`}
      />
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

interface CustomerModalProps {
  mode: ModalMode;
  initialData?: CustomerFormData;
  onSubmit: (data: CustomerFormData) => void;
  onClose: () => void;
}

function CustomerModal({ mode, initialData, onSubmit, onClose }: CustomerModalProps) {
  const [form, setForm] = useState<CustomerFormData>(
    initialData ?? { name: '', phone: '', address: '' }
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const setField = (field: keyof CustomerFormData) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(form);
  };

  const title = mode === 'create' ? 'Thêm khách hàng mới' : 'Chỉnh sửa thông tin';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl">
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {mode === 'create' && (
            <FormField
              label="Tên khách hàng *"
              value={form.name}
              onChange={setField('name')}
              error={errors.name}
              placeholder="Nguyễn Văn A"
            />
          )}
          <FormField
            label="Số điện thoại *"
            value={form.phone}
            onChange={setField('phone')}
            error={errors.phone}
            placeholder="0901234567"
            type="tel"
          />
          <FormField
            label="Địa chỉ *"
            value={form.address}
            onChange={setField('address')}
            error={errors.address}
            placeholder="123 Đường ABC, Quận XYZ"
          />
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {mode === 'create' ? 'Thêm mới' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CustomerCardProps {
  customer: Customer;
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
}

function CustomerCard({ customer, onEdit, onDelete }: CustomerCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <span className="text-blue-700 font-semibold text-sm">
              {customer.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate">{customer.name}</p>
            <p className="text-sm text-gray-500">{customer.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(customer)}
            className="px-3 py-1.5 text-xs font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Sửa
          </button>
          {confirmDelete ? (
            <button
              onClick={() => onDelete(customer.id)}
              className="px-3 py-1.5 text-xs font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
            >
              Xác nhận
            </button>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              Xóa
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-500 truncate">
          <span className="font-medium text-gray-600">Địa chỉ:</span> {customer.address}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="bg-gray-50 rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-gray-900">{customer.totalOrders}</p>
          <p className="text-xs text-gray-500">Đơn hàng</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-2.5 text-center">
          <p className="text-sm font-bold text-blue-700 truncate">{formatCurrency(customer.totalSpent)}</p>
          <p className="text-xs text-gray-500">Tổng chi tiêu</p>
        </div>
      </div>

      {confirmDelete && (
        <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-100">
          <p className="text-xs text-red-600 text-center">
            Bạn chắc chắn muốn xóa khách hàng này?{' '}
            <button
              onClick={() => setConfirmDelete(false)}
              className="underline font-medium hover:no-underline"
            >
              Hủy
            </button>
          </p>
        </div>
      )}
    </div>
  );
}

interface LivestreamCommentsProps {
  comments: LivestreamComment[];
}

function LivestreamComments({ comments }: LivestreamCommentsProps) {
  return (
    <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Comment Livestream</h2>
          <p className="text-sm text-gray-500">Mô phỏng comment đổ về tự động và khớp SĐT.</p>
        </div>
        <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700 border border-green-100">
          Live simulation
        </span>
      </div>

      {comments.length === 0 ? (
        <div className="py-8 text-center text-sm text-gray-400">Đang chờ comment mới…</div>
      ) : (
        <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
          {comments.map((comment) => (
            <div key={comment.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{comment.username}</p>
                  <p className="text-sm text-gray-600 mt-1">{comment.content}</p>
                </div>
                <span
                  className={`shrink-0 px-2 py-1 rounded-full text-xs font-medium ${
                    comment.status === 'matched'
                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}
                >
                  {comment.status === 'matched' ? 'Đã khớp' : 'Khách mới'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                <span>{comment.timestamp}</span>
                {comment.phone && <span>SĐT: {comment.phone}</span>}
                {comment.matchedCustomerName && <span>Khách: {comment.matchedCustomerName}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CustomerManager() {
  const { customers, isLoading, error, refetch, setCustomers } = useCustomers();
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [comments, setComments] = useState<LivestreamComment[]>([]);
  const customersRef = useRef<Customer[]>(customers);

  useEffect(() => {
    customersRef.current = customers;
  }, [customers]);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  useEffect(() => {
    if (isLoading || error) return;

    let index = 0;
    const interval = window.setInterval(() => {
      const source = MOCK_LIVESTREAM_COMMENTS[index % MOCK_LIVESTREAM_COMMENTS.length];
      const phone = extractPhone(source.content);
      const matchedCustomer = phone
        ? customersRef.current.find((customer) => customer.phone === phone)
        : undefined;

      if (matchedCustomer) {
        setCustomers((prev) =>
          prev.map((customer) =>
            customer.id === matchedCustomer.id
              ? {
                  ...customer,
                  totalOrders: customer.totalOrders + 1,
                  totalSpent: customer.totalSpent + 350000,
                }
              : customer
          )
        );
      }

      const comment: LivestreamComment = {
        id: `${Date.now()}-${index}`,
        username: source.username,
        content: source.content,
        timestamp: new Intl.DateTimeFormat('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }).format(new Date()),
        status: matchedCustomer ? 'matched' : 'new',
        phone,
        matchedCustomerName: matchedCustomer?.name,
      };

      setComments((prev) => [comment, ...prev].slice(0, 20));
      index += 1;
    }, 2500);

    return () => window.clearInterval(interval);
  }, [error, isLoading, setCustomers]);

  const handleCreate = (data: CustomerFormData) => {
    const newCustomer: Customer = {
      id: generateId(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      totalOrders: 0,
      totalSpent: 0,
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setModalMode(null);
  };

  const handleUpdate = (data: CustomerFormData) => {
    if (!editingCustomer) return;
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === editingCustomer.id
          ? { ...c, phone: data.phone.trim(), address: data.address.trim() }
          : c
      )
    );
    setEditingCustomer(null);
    setModalMode(null);
  };

  const handleDelete = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const openEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingCustomer(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Khách hàng</h1>
          {!isLoading && !error && (
            <p className="text-sm text-gray-500 mt-0.5">
              {customers.length} khách hàng trong hệ thống
            </p>
          )}
        </div>
        <button
          onClick={() => setModalMode('create')}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Thêm khách hàng
        </button>
      </div>

      {/* Search */}
      {!isLoading && !error && customers.length > 0 && (
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên hoặc số điện thoại…"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors"
          />
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState onAdd={() => setModalMode('create')} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredCustomers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {modalMode === 'create' && (
        <CustomerModal
          mode="create"
          onSubmit={handleCreate}
          onClose={closeModal}
        />
      )}
      {modalMode === 'edit' && editingCustomer && (
        <CustomerModal
          mode="edit"
          initialData={{
            name: editingCustomer.name,
            phone: editingCustomer.phone,
            address: editingCustomer.address,
          }}
          onSubmit={handleUpdate}
          onClose={closeModal}
        />
      )}
    </div>

    <LivestreamComments comments={comments} />
  </div>
  );
}
