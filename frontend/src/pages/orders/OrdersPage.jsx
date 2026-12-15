import { useCallback, useEffect, useState } from 'react';
import { Clock, Key, Package, ShoppingBag } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { Badge } from '../../components/common/Badge';
import { formatOrderReferences } from '../../utils/orderReference';

const activeStatus = (status) => !['Completed', 'Cancelled', 'Delivered'].includes(status);

export const OrdersPage = ({ onBrowseCatalog }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pickupDetails, setPickupDetails] = useState({});
  const [pickupLoading, setPickupLoading] = useState(() => new Set());
  const [cancelling, setCancelling] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await orderService.getOrders();
      setOrders(result.data || []);
    } catch (requestError) {
      setError(requestError.message || 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const loadPickupOtp = useCallback(async (order) => {
    setActionError('');
    setPickupLoading((previous) => new Set(previous).add(order.vendorOrderId));
    try {
      const result = await orderService.getStudentVendorOrder(order.vendorOrderId);
      setPickupDetails((previous) => ({ ...previous, [order.vendorOrderId]: result.data }));
    } catch (requestError) {
      setActionError(requestError.message || 'Could not load the pickup OTP for this order.');
    } finally {
      setPickupLoading((previous) => {
        const next = new Set(previous);
        next.delete(order.vendorOrderId);
        return next;
      });
    }
  }, []);

  useEffect(() => {
    orders
      .filter((order) => order.status === 'Ready for Pickup'
        && !pickupDetails[order.vendorOrderId]
        && !pickupLoading.has(order.vendorOrderId))
      .forEach((order) => { void loadPickupOtp(order); });
  }, [orders, pickupDetails, pickupLoading, loadPickupOtp]);

  const cancel = async () => {
    if (!cancelling) return;
    setActionError('');
    try {
      await orderService.cancelOrder(cancelling.id);
      setCancelling(null);
      await load();
    } catch (requestError) {
      setActionError(requestError.message || 'Order cancellation is unavailable. Please contact the vendor.');
    }
  };

  const badge = (status) => {
    const variant = status === 'Completed' || status === 'Delivered' ? 'emerald' : status === 'Cancelled' ? 'burgundy' : 'primary';
    return <Badge variant={variant}>{status}</Badge>;
  };
  const sorted = [...orders].sort((a, b) => Number(activeStatus(b.status)) - Number(activeStatus(a.status)) || new Date(b.date) - new Date(a.date));
  const formattedReferences = formatOrderReferences(orders.map((order) => ({
    value: order.orderNumber,
    vendorOrderId: order.vendorOrderId,
  })));
  const referenceByVendorOrderId = new Map(orders.map((order, index) => [
    String(order.vendorOrderId), formattedReferences[index],
  ]));

  return <main className="mx-auto min-h-[70vh] w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <header className="mb-7 border-b border-[#D8C3AE] pb-5"><h1 className="text-2xl font-bold text-[#321B12] sm:text-3xl">My orders</h1><p className="mt-1 text-sm text-[#715744]">Review each vendor order and its current pickup status.</p></header>
    {error && <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={load} className="min-h-9 rounded-md border border-red-300 px-3 font-semibold hover:bg-red-100">Retry</button></div>}
    {actionError && <div role="alert" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{actionError}</div>}
    {loading ? <p role="status" className="py-16 text-center text-sm text-[#715744]">Loading orders…</p> : orders.length ? <div className="space-y-4">
      {sorted.map((order) => <article key={order.vendorOrderId} className="overflow-hidden rounded-xl border border-[#D8C3AE] bg-white">
        <header className="flex flex-col justify-between gap-3 border-b border-[#E8D5C1] bg-[#FFFCF8] p-4 sm:flex-row sm:items-center sm:p-5"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F7EFE5] text-[#633D29]"><Package className="h-5 w-5" /></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="break-all text-sm font-semibold text-[#321B12]">{order.vendorName} · Order {referenceByVendorOrderId.get(String(order.vendorOrderId))}</h2>{badge(order.status)}</div><p className="mt-1 text-xs text-[#715744]">{order.date ? new Date(order.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Date unavailable'}{order.paymentMethod ? ' · Payment due at pickup' : ''}</p></div></div></header>
        <details className="border-b border-[#E8D5C1] px-4 py-2 text-xs text-[#715744] sm:px-5"><summary className="cursor-pointer">View full order reference</summary><code className="break-all">{order.orderNumber}</code></details>
        <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div><div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#321B12]"><Clock className="h-4 w-4 text-[#633D29]" />Order status</div>{order.timeline?.length ? <ol className="space-y-2 border-l border-[#D8C3AE] pl-4">{order.timeline.map((step, index) => <li key={step.step || index} className="relative text-sm"><span className="absolute -left-[1.3rem] top-1.5 h-2 w-2 rounded-full bg-[#8A6248]" /><span className="font-medium text-[#321B12]">{step.title}</span>{step.time && <span className="ml-2 text-xs text-[#715744]">{step.time}</span>}</li>)}</ol> : <p className="text-sm text-[#715744]">Current status: {order.status}</p>}
            <p className="mt-4 break-words text-sm text-[#715744]">Pickup point: <span className="font-medium text-[#321B12]">{order.pickupNote}</span></p>
            {order.status === 'Ready for Pickup' && <div className="mt-4 rounded-lg border border-[#D8C3AE] bg-[#FFFCF8] p-4">{pickupDetails[order.vendorOrderId]?.pickupOtp ? <><p className="text-sm font-semibold text-[#321B12]">Pickup OTP for {order.vendorName}</p><p className="mt-1 text-xs text-[#715744]">Show this code to this vendor at the campus pickup hub.</p><p className="mt-2 inline-flex items-center gap-2 text-lg font-bold tracking-widest text-[#633D29]"><Key className="h-4 w-4" />{pickupDetails[order.vendorOrderId].pickupOtp}</p></> : <button type="button" disabled={pickupLoading.has(order.vendorOrderId)} onClick={() => loadPickupOtp(order)} className="min-h-10 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white disabled:opacity-50">{pickupLoading.has(order.vendorOrderId) ? 'Loading pickup OTP…' : 'Retry pickup OTP'}</button>}</div>}
          </div>
          <aside className="rounded-lg bg-[#F7EFE5] p-4">{order.status === 'Completed' && <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">Collection confirmed for this order.</p>}<h3 className="text-sm font-semibold text-[#321B12]">Items ({order.items?.length || 0})</h3><ul className="mt-2 space-y-2">{order.items?.map((item, index) => <li key={item.id || index} className="flex justify-between gap-3 text-sm"><span className="min-w-0 break-words text-[#715744]">{item.name} × {item.quantity}</span><span className="shrink-0 font-medium text-[#321B12]">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span></li>)}</ul><div className="mt-3 flex justify-between border-t border-[#D8C3AE] pt-3 text-sm font-bold text-[#321B12]"><span>Total</span><span>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span></div></aside>
        </div>
        {activeStatus(order.status) && <footer className="border-t border-[#E8D5C1] px-4 py-3 text-right sm:px-5"><button type="button" onClick={() => { setActionError(''); setCancelling(order); }} className="min-h-9 rounded-lg border border-[#D8C3AE] px-3 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">Cancel order</button></footer>}
      </article>)}
    </div> : <div className="rounded-xl border border-[#D8C3AE] bg-white px-5 py-12 text-center"><ShoppingBag className="mx-auto h-8 w-8 text-[#8A6248]" /><h2 className="mt-3 font-semibold text-[#321B12]">No orders yet</h2><p className="mt-1 text-sm text-[#715744]">Your purchases will appear here.</p><button type="button" onClick={onBrowseCatalog} className="mt-4 min-h-10 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]">Browse catalog</button></div>}
    {cancelling && <div className="fixed inset-0 z-50 grid place-items-center bg-[#21110B]/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCancelling(null); }}><section role="dialog" aria-modal="true" aria-labelledby="cancel-order-title" className="w-full max-w-md rounded-xl border border-[#D8C3AE] bg-white p-5 shadow-xl"><h2 id="cancel-order-title" className="text-lg font-bold text-[#321B12]">Cancel this order?</h2><p className="mt-2 text-sm text-[#715744]">Cancel order {referenceByVendorOrderId.get(String(cancelling.vendorOrderId))} from {cancelling.vendorName}?</p>{actionError && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{actionError}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setCancelling(null)} className="min-h-10 rounded-lg border border-[#D8C3AE] px-4 text-sm font-semibold text-[#633D29]">Keep order</button><button type="button" onClick={cancel} className="min-h-10 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]">Confirm cancel</button></div></section></div>}
  </main>;
};
