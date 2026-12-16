import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Clock3, ShieldCheck } from 'lucide-react';
import Button from '../../components/ui/Button';
import { downloadVendorApplicationDocument, getMyVendorApplication, resubmitVendorApplication } from '../../api/vendorApplicationApi';

const blankApplication = {
  contactName: '', contactEmail: '', phone: '', shopName: '', shopDescription: '', shopAddress: '', governmentIdType: '', gstNumber: '',
};

function dateLabel(value, legacy = false) {
  if (!value) return 'Not available in historical records';
  const raw = String(value).replace('T', ' ');
  return `${raw}${legacy ? ' (historical; timezone not recorded)' : ' UTC'}`;
}

export const VendorPendingPage = ({ user }) => {
  const [application, setApplication] = useState(null);
  const [form, setForm] = useState(blankApplication);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [uploads, setUploads] = useState({ governmentId: null, businessProof: null, shopPhoto: null });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyVendorApplication();
      setApplication(data);
      const current = data?.revisions?.find((revision) => revision.current);
      if (current) {
        setForm({
          contactName: current.contactName || '',
          contactEmail: current.contactEmail || '',
          phone: current.phone || '',
          shopName: current.shopName || '',
          shopDescription: current.shopDescription || '',
          shopAddress: current.shopAddress || '',
          governmentIdType: current.governmentIdType || '',
          gstNumber: current.gstNumber || '',
        });
      }
    } catch (loadError) {
      setError(loadError.message || 'Could not load your vendor application.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function submit(event) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      const updated = await resubmitVendorApplication({
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        phone: form.phone.trim() || null,
        shopName: form.shopName.trim(),
        shopDescription: form.shopDescription.trim() || null,
        shopAddress: form.shopAddress.trim() || null,
        governmentIdType: form.governmentIdType,
        gstNumber: form.gstNumber.trim() || null,
        ...uploads,
      });
      setApplication(updated);
      setNotice('Your new application revision was submitted. It is now waiting for admin review.');
    } catch (submitError) {
      setError(submitError.status === 409
        ? 'This application changed while you were editing. Reload the latest status before trying again.'
        : submitError.message || 'Could not resubmit your application. Your edits are still available.');
    } finally {
      setSaving(false);
    }
  }

  const revisions = application?.revisions || [];
  const current = revisions.find((revision) => revision.current);
  const rejected = application?.approvalStatus === 'REJECTED';

  if (loading) {
    return <div className="bg-[#F7EFE5] px-4 py-16 sm:px-6"><div className="mx-auto max-w-2xl rounded-3xl border border-[#E8D5C1] bg-white p-8 text-sm text-[#633D29]" role="status">Loading your application history…</div></div>;
  }

  if (error && !application) {
    return <div className="bg-[#F7EFE5] px-4 py-16 sm:px-6"><div className="mx-auto max-w-2xl rounded-3xl border border-[#E8D5C1] bg-white p-8"><div role="alert" className="mb-4 flex gap-2 text-sm text-[#633D29]"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div><Button variant="secondary" onClick={load}>Retry</Button></div></div>;
  }

  return (
    <div className="bg-[#F7EFE5] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="rounded-3xl border border-[#E8D5C1] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8D5C1] text-[#321B12]">
            <Clock3 className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#633D29]">Vendor application</p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#321B12]">
            {rejected ? 'Your application was rejected' : 'Your store is waiting for approval'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4C2D1F]">
            {user?.email ? `${user.email} is signed in as a vendor.` : 'This vendor account is signed in.'} Store, product, inventory, and order tools stay closed until an application revision is approved.
          </p>
          {current?.rejectionReason ? <div className="mt-5 rounded-xl border border-[#D8C3AE] bg-[#F7EFE5] p-4"><strong className="text-sm text-[#321B12]">Rejection reason</strong><p className="mt-1 whitespace-pre-wrap text-sm text-[#4C2D1F]">{current.rejectionReason}</p></div> : null}
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#F7EFE5] px-3 py-3 text-sm text-[#321B12]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{rejected ? 'You may edit and submit a new application revision. Your existing account and vendor profile will be kept.' : 'An administrator reviews vendor applications. A pending application cannot be resubmitted.'}</span>
          </div>
        </section>

        {error ? <div role="alert" className="rounded-xl border border-[#D8C3AE] bg-white p-3 text-sm text-[#633D29]">{error}{application ? <Button className="ml-2" size="sm" variant="secondary" onClick={load}>Reload status/history</Button> : null}</div> : null}
        {notice ? <div role="status" className="rounded-xl border border-[#D8C3AE] bg-white p-3 text-sm text-[#321B12]">{notice}</div> : null}

        {rejected ? <form onSubmit={submit} className="space-y-4 rounded-3xl border border-[#E8D5C1] bg-white p-6 shadow-sm sm:p-8">
          <div><h2 className="text-xl font-bold text-[#321B12]">Edit and resubmit</h2><p className="mt-1 text-sm text-[#633D29]">Contact details here are application snapshots; they do not change your account login or credentials.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['contactName', 'Contact name', 100], ['contactEmail', 'Contact email', 150], ['phone', 'Phone', 15],
              ['shopName', 'Shop name', 100], ['shopAddress', 'Business address', 200],
            ].map(([name, label, maxLength]) => <label key={name} className="block text-sm font-semibold text-[#321B12]">{label}
              <input required={['contactName', 'contactEmail', 'shopName', 'shopAddress'].includes(name)} type={name === 'contactEmail' ? 'email' : 'text'} maxLength={maxLength} value={form[name]} onChange={(event) => setForm((previous) => ({ ...previous, [name]: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#633D29]" />
            </label>)}
            <label className="block text-sm font-semibold text-[#321B12] sm:col-span-2">Shop description
              <textarea maxLength={500} rows={4} value={form.shopDescription} onChange={(event) => setForm((previous) => ({ ...previous, shopDescription: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#633D29]" />
            </label>
            <label className="block text-sm font-semibold text-[#321B12]">Government photo ID type<select required value={form.governmentIdType} onChange={(event) => setForm((previous) => ({ ...previous, governmentIdType: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5"><option value="">Select ID type</option><option value="PASSPORT">Passport</option><option value="DRIVING_LICENSE">Driving license</option><option value="NATIONAL_ID">National ID</option><option value="OTHER_GOVERNMENT_ID">Other government photo ID</option></select></label>
            <label className="block text-sm font-semibold text-[#321B12] sm:col-span-2">GST number (optional, if applicable)<input maxLength={15} value={form.gstNumber} onChange={(event) => setForm((previous) => ({ ...previous, gstNumber: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#633D29]" /></label>
            {[['governmentId', 'Government photo ID image'], ['businessProof', 'Business proof (PDF or image)'], ['shopPhoto', 'Shop photo (image)']].map(([key, label]) => <label key={key} className="block text-sm font-semibold text-[#321B12] sm:col-span-2">{label} <span className="text-[#9C4A32]">Required for every revision</span><input required type="file" accept={key === 'shopPhoto' || key === 'governmentId' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf,image/jpeg,image/png,image/webp,image/gif'} onChange={(event) => setUploads((previous) => ({ ...previous, [key]: event.target.files?.[0] || null }))} className="mt-1.5 block w-full text-sm" /></label>)}
          </div>
          <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Submitting…' : 'Submit new revision'}</Button>
        </form> : null}

        <section className="rounded-3xl border border-[#E8D5C1] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-[#321B12]">Application history</h2>
          {revisions.length ? <ol className="mt-4 space-y-3">
            {[...revisions].reverse().map((revision) => <li key={revision.id} className="rounded-xl border border-[#E8D5C1] bg-[#FFFCF8] p-4">
              <div className="flex flex-wrap justify-between gap-2"><strong>Revision {revision.revisionNumber}{revision.current ? ' · Current' : ''}</strong><span className="text-sm font-semibold text-[#633D29]">{revision.status}</span></div>
              <p className="mt-2 text-sm">{revision.shopName}</p>
              <p className="mt-1 text-xs text-[#633D29]">Submitted: {dateLabel(revision.submittedAt, revision.legacyImport)}</p>
              <p className="text-xs text-[#633D29]">Reviewed: {dateLabel(revision.reviewedAt, revision.legacyImport)}</p>
              {revision.reviewerName ? <p className="text-xs text-[#633D29]">Reviewer: {revision.reviewerName}{revision.reviewerEmail ? ` (${revision.reviewerEmail})` : ''}</p> : null}
              {revision.rejectionReason ? <p className="mt-2 whitespace-pre-wrap text-sm text-[#4C2D1F]"><strong>Reason:</strong> {revision.rejectionReason}</p> : null}
              <p className="mt-2 text-xs text-[#633D29]">Government ID type: {revision.governmentIdType || 'Not available in historical records'}</p>
              {revision.gstNumber && <p className="mt-1 text-xs text-[#633D29]">GST: {revision.gstNumber}</p>}
              {revision.documents?.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{revision.documents.map((document) => <button type="button" key={document.id} onClick={() => downloadVendorApplicationDocument(document.id).catch((downloadError) => setError(downloadError.message))} className="rounded-lg border border-[#D8C3AE] px-3 py-2 text-xs font-semibold text-[#633D29]">View {document.documentType.replaceAll('_', ' ').toLowerCase()}</button>)}</div>}
            </li>)}
          </ol> : <p className="mt-2 text-sm text-[#633D29]">No application revisions are available.</p>}
        </section>
      </div>
    </div>
  );
};
