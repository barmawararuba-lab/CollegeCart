import { useState } from 'react'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'

export default function RejectVendorDialog({ vendor, busy, onClose, onConfirm }) {
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const trimmedReason = reason.trim()
  const invalid = !trimmedReason || trimmedReason.length > 500

  async function submit() {
    if (invalid) return
    setSubmitting(true)
    try {
      await onConfirm(trimmedReason)
    } finally {
      setSubmitting(false)
    }
  }

  return <Modal open={Boolean(vendor)} onClose={onClose} closeDisabled={busy || submitting} title={`Reject ${vendor?.shopName ?? 'application'}?`} subtitle="This decision is final for this application revision. The vendor may submit a new revision later." footer={<><Button variant="secondary" onClick={onClose} disabled={busy || submitting}>Cancel</Button><Button variant="danger" onClick={submit} disabled={busy || submitting || invalid}>{busy || submitting ? 'Rejecting...' : 'Reject application'}</Button></>}>
    {vendor ? <div className="reject-context"><Avatar name={vendor.ownerName} tone="rose" /><div><div className="reject-context-name">{vendor.shopName}</div><div className="reject-context-meta">{vendor.ownerName} / {vendor.email}</div></div></div> : null}
    <label className="mt-4 block text-sm font-semibold text-[#321B12]">
      Rejection reason <span aria-hidden="true">*</span>
      <textarea
        required
        maxLength={500}
        rows={4}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#633D29]"
        aria-describedby="vendor-rejection-reason-count"
      />
      <span id="vendor-rejection-reason-count" className="mt-1 block text-right text-xs font-normal text-[#633D29]">
        {reason.length}/500 characters
      </span>
    </label>
  </Modal>
}
