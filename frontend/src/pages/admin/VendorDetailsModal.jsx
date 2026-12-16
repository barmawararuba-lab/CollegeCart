import { useCallback, useEffect, useState } from 'react'
import Avatar from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { downloadVendorApplicationDocument, getVendorRevisions } from '../../api/adminApi'

function dateLabel(value, legacy = false) {
  if (!value) return 'Not available in historical records'
  const raw = String(value).replace('T', ' ')
  return `${raw}${legacy ? ' (historical; timezone not recorded)' : ' UTC'}`
}

export default function VendorDetailsModal({ vendor, busy, onClose, onApprove, onReject }) {
  const [revisions, setRevisions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const pending = vendor?.status === 'Pending'
  const vendorId = vendor?.id

  const loadRevisions = useCallback(async () => {
    if (!vendorId) return
    setLoading(true)
    setError(null)
    try {
      setRevisions(await getVendorRevisions(vendorId))
    } catch (loadError) {
      setError(loadError.message || 'Could not load application history.')
    } finally {
      setLoading(false)
    }
  }, [vendorId])

  useEffect(() => {
    setRevisions([])
    loadRevisions()
  }, [loadRevisions])

  if (!vendor) return null

  return <Modal open onClose={onClose} closeDisabled={busy} size="lg" title="Vendor application" subtitle={`Application ${vendor.id}`} footer={<><Button variant="secondary" onClick={onClose} disabled={busy}>Close</Button>{pending ? <><Button variant="ghost" onClick={() => onReject(vendor)} disabled={busy}>Reject application</Button><Button variant="primary" icon="check" onClick={() => onApprove(vendor)} disabled={busy}>Approve vendor</Button></> : null}</>}>
    <div className="vendor-hero"><Avatar name={vendor.ownerName} size="lg" /><div className="vendor-hero-text"><div className="vendor-hero-name">{vendor.shopName}<StatusBadge status={vendor.status} kind="vendor" /></div><div className="vendor-hero-owner">{vendor.ownerName}</div></div></div>
    <div className="detail-grid">
      <section className="detail-block"><h3 className="detail-block-title">Contact details</h3><p className="detail-line">{vendor.email}</p><p className="detail-line">{vendor.phoneNumber || 'Phone number not provided'}</p></section>
      <section className="detail-block"><h3 className="detail-block-title">Current application</h3><p className="detail-line">{vendor.campusLocation || 'Address not provided'}</p><p className="detail-line">Submitted: {dateLabel(vendor.submittedAt, vendor.legacyImport)}</p><p className="detail-line">Reviewed: {dateLabel(vendor.reviewedAt, vendor.legacyImport)}</p>{vendor.reviewerName ? <p className="detail-line">Reviewer: {vendor.reviewerName}{vendor.reviewerEmail ? ` (${vendor.reviewerEmail})` : ''}</p> : null}</section>
      <section className="detail-block detail-block--span"><h3 className="detail-block-title">Shop description</h3><p className="vendor-description">{vendor.description || 'No shop description provided.'}</p></section>
      {vendor.status === 'Rejected' && vendor.rejectionReason ? <section className="detail-block detail-block--span"><h3 className="detail-block-title">Rejection reason</h3><p className="vendor-description">{vendor.rejectionReason}</p></section> : null}
      <section className="detail-block detail-block--span">
        <h3 className="detail-block-title">Application history</h3>
        {loading ? <p className="vendor-description" role="status">Loading revision history…</p> : null}
        {error ? <div role="alert" className="vendor-description">{error} <Button size="sm" variant="secondary" onClick={loadRevisions}>Retry</Button></div> : null}
        {!loading && !error && revisions.length === 0 ? <p className="vendor-description">No revision history was returned.</p> : null}
        <ol className="mt-3 space-y-3">
          {[...revisions].reverse().map((revision) => (
            <li key={revision.id} className="rounded-xl border border-[#E8D5C1] bg-[#FFFCF8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>Revision {revision.revisionNumber}{revision.current ? ' · Current' : ''}</strong>
                <StatusBadge status={String(revision.status || '').toLowerCase().replace(/^./, (letter) => letter.toUpperCase())} kind="vendor" />
              </div>
              {revision.legacyImport ? <p className="mt-2 text-xs text-[#633D29]">Imported from available legacy records. Missing historical details are not inferred.</p> : null}
              <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                <p>Contact: {revision.contactName}</p><p>Email: {revision.contactEmail}</p>
                <p>Government ID type: {revision.governmentIdType || 'Not available in historical records'}</p>
                {revision.gstNumber ? <p>GST number: {revision.gstNumber}</p> : null}
                <p>Phone: {revision.phone || 'Not provided'}</p><p>Shop: {revision.shopName}</p>
                <p className="sm:col-span-2">Description: {revision.shopDescription || 'Not provided'}</p>
                <p className="sm:col-span-2">Address: {revision.shopAddress || 'Not provided'}</p>
                <p>Submitted: {dateLabel(revision.submittedAt, revision.legacyImport)}</p><p>Reviewed: {dateLabel(revision.reviewedAt, revision.legacyImport)}</p>
                <p className="sm:col-span-2">Reviewer: {revision.reviewerName || 'Not available'}{revision.reviewerEmail ? ` (${revision.reviewerEmail})` : ''}</p>
                {revision.rejectionReason ? <p className="sm:col-span-2"><strong>Rejection reason:</strong> {revision.rejectionReason}</p> : null}
                {revision.documents?.length > 0 && <div className="sm:col-span-2 flex flex-wrap gap-2">{revision.documents.map((document) => <button key={document.id} type="button" onClick={() => downloadVendorApplicationDocument(document.id).catch((downloadError) => setError(downloadError.message))} className="rounded-lg border border-[#D8C3AE] px-3 py-2 text-xs font-semibold text-[#633D29]">View {document.documentType.replaceAll('_', ' ').toLowerCase()}</button>)}</div>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  </Modal>
}
