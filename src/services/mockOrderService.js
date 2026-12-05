import { sampleOrders } from '../data/sampleOrders';
import { STORAGE_KEYS } from './storageKeys';
import { mockBookService } from './mockBookService';

export const ORDER_STATUS = {
  PENDING: 'Pending Verification',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};

export const PAYMENT_STATUS = {
  PENDING: 'Pending Verification',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
};

const readOrders = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(sampleOrders));
      return JSON.parse(JSON.stringify(sampleOrders));
    }
    return JSON.parse(raw);
  } catch {
    return JSON.parse(JSON.stringify(sampleOrders));
  }
};

const writeOrders = (orders) => {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
};

const generateOrderReference = (existingOrders) => {
  const year = new Date().getFullYear();
  const nextNumber = 1001 + existingOrders.length;
  const randomSuffix = Math.floor(10 + Math.random() * 89);
  return `HB-${year}-${nextNumber}${randomSuffix}`.slice(0, 14);
};

export const mockOrderService = {
  getOrders() {
    const orders = readOrders();
    return [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getOrderById(idOrRef) {
    const orders = readOrders();
    return (
      orders.find((o) => o.id === idOrRef || o.orderReference === idOrRef) || null
    );
  },

  hasOrdersForBook(bookId) {
    const orders = readOrders();
    return orders.some((order) =>
      order.items.some((item) => item.bookId === bookId)
    );
  },

  submitOrder({ customer, items, subtotal, deliveryCharge, totalAmount, payment }) {
    const orders = readOrders();
    const id = `ord-${Date.now()}`;
    const orderReference = generateOrderReference(orders);

    const newOrder = {
      id,
      orderReference,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: customer.fullName.trim(),
        mobile: customer.mobile.trim(),
        email: customer.email.trim(),
        doorNumber: customer.doorNumber.trim(),
        streetArea: customer.streetArea.trim(),
        villageCity: customer.villageCity.trim(),
        mandal: customer.mandal?.trim() || '',
        district: customer.district.trim(),
        state: customer.state.trim(),
        pinCode: customer.pinCode.trim(),
        deliveryInstructions: customer.deliveryInstructions?.trim() || '',
      },
      items: items.map((item) => ({
        bookId: item.id,
        title: item.title,
        author: item.author,
        unitPrice: Number(item.price),
        quantity: Number(item.quantity),
        coverImage: item.coverImage,
      })),
      subtotal: Number(subtotal),
      deliveryCharge: Number(deliveryCharge),
      totalAmount: Number(totalAmount),
      payment: {
        transactionRef: payment.transactionRef.trim(),
        screenshotUrl: payment.screenshotUrl,
        screenshotName: payment.screenshotName || 'payment-proof.png',
        status: PAYMENT_STATUS.PENDING,
      },
      orderStatus: ORDER_STATUS.PENDING,
      rejectionReason: '',
    };

    writeOrders([newOrder, ...orders]);
    mockBookService.decrementStockForItems(newOrder.items);
    return newOrder;
  },

  updatePaymentStatus(orderId, paymentStatus) {
    if (!Object.values(PAYMENT_STATUS).includes(paymentStatus)) {
      throw new Error('Invalid payment status.');
    }
    const orders = readOrders();
    let updatedOrder = null;
    const next = orders.map((order) => {
      if (order.id !== orderId) return order;
      updatedOrder = {
        ...order,
        payment: {
          ...order.payment,
          status: paymentStatus,
        },
      };
      return updatedOrder;
    });
    writeOrders(next);
    return updatedOrder;
  },

  acceptOrder(orderId) {
    const orders = readOrders();
    const target = orders.find((o) => o.id === orderId);
    if (!target) throw new Error('Order not found.');
    if (target.payment?.status !== PAYMENT_STATUS.VERIFIED) {
      throw new Error(
        'Payment must be marked Verified before accepting this order.'
      );
    }

    let updatedOrder = null;
    const next = orders.map((order) => {
      if (order.id !== orderId) return order;
      updatedOrder = {
        ...order,
        orderStatus: ORDER_STATUS.ACCEPTED,
        rejectionReason: '',
      };
      return updatedOrder;
    });
    writeOrders(next);
    return updatedOrder;
  },

  rejectOrder(orderId, reason) {
    const trimmedReason = (reason || '').trim();
    if (!trimmedReason) {
      throw new Error('Please provide a rejection reason before rejecting the order.');
    }
    const orders = readOrders();
    let updatedOrder = null;
    const next = orders.map((order) => {
      if (order.id !== orderId) return order;
      updatedOrder = {
        ...order,
        orderStatus: ORDER_STATUS.REJECTED,
        rejectionReason: trimmedReason,
        payment: {
          ...order.payment,
          status:
            order.payment.status === PAYMENT_STATUS.PENDING
              ? PAYMENT_STATUS.REJECTED
              : order.payment.status,
        },
      };
      return updatedOrder;
    });
    writeOrders(next);
    return updatedOrder;
  },

  deleteOrder(orderId) {
    const orders = readOrders();
    const next = orders.filter((o) => o.id !== orderId);
    writeOrders(next);
    return true;
  },
};
