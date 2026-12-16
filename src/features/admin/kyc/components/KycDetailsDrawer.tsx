"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { Kyc } from "../types/kyc.types";
import StatusBadge from "./StatusBadge";
import DocumentPreview from "./DocumentPreview";

interface Props {
  open: boolean;
  kyc?: Kyc | null;
  onClose: () => void;
  onApprove: (kyc: Kyc) => void;
  onReject: (kyc: Kyc) => void;
}

export default function KycDetailsDrawer({
  open,
  kyc,
  onClose,
  onApprove,
  onReject,
}: Props) {
  if (!open || !kyc) return null;

  const customer = kyc.user;

  return (
    <>
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close KYC details"
        className="fixed inset-0 z-40 cursor-default bg-black/40"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="kyc-drawer-title"
        className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-3xl flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between border-b bg-white px-5 py-4 sm:px-6">
          <div>
            <h2
              id="kyc-drawer-title"
              className="text-xl font-bold text-gray-900"
            >
              KYC Details
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review customer verification information and documents.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border p-2 transition hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </header>

        {/* Scrollable content */}
        <div className="flex-1 space-y-8 overflow-y-auto p-5 sm:p-6">
          {/* Customer */}
          <section className="rounded-xl border p-5">
            <SectionHeading>Customer</SectionHeading>

            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Name" value={customer?.name} />
              <Info label="Email" value={customer?.email} />
              <Info label="Phone" value={customer?.phone} />
              <Info label="Country" value={customer?.country} />

              <Info
                label="Account Verification"
                value={
                  customer?.is_verified
                    ? "Verified"
                    : "Not Verified"
                }
              />
            </div>
          </section>

          {/* Personal information */}
          <section className="rounded-xl border p-5">
            <SectionHeading>Personal Information</SectionHeading>

            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="First Name" value={kyc.first_name} />
              <Info label="Last Name" value={kyc.last_name} />
              <Info label="Middle Name" value={kyc.middle_name} />
              <Info label="Date of Birth" value={kyc.date_of_birth} />
              <Info label="Gender" value={kyc.gender} />
              <Info label="Marital Status" value={kyc.marital_status} />
              <Info label="Nationality" value={kyc.nationality} />
              <Info label="Occupation" value={kyc.occupation} />
              <Info label="Income Source" value={kyc.source_of_income} />
            </div>
          </section>

          {/* Verification */}
          <section className="rounded-xl border p-5">
            <SectionHeading>Verification</SectionHeading>

            <div className="grid gap-4 sm:grid-cols-2">
              <Info
                label="Verification Level"
                value={
                  kyc.level != null
                    ? `Level ${kyc.level}`
                    : null
                }
              />

              <div>
                <p className="text-sm text-gray-500">Status</p>
                <div className="mt-2">
                  <StatusBadge status={kyc.status} />
                </div>
              </div>

              <Info label="Document Type" value={kyc.document_type} />
              <Info label="ID Number" value={kyc.id_number} />
              <Info
                label="Verification Provider"
                value={kyc.verification_provider}
              />
              <Info
                label="Provider Reference"
                value={kyc.provider_reference}
              />
            </div>
          </section>

          {/* Documents */}
          <section>
            <SectionHeading>Uploaded Documents</SectionHeading>

            <div className="grid gap-5 sm:grid-cols-2">
              <DocumentImage
                title="Front of ID"
                kycId={kyc.id}
                type="front"
                available={Boolean(kyc.id_front)}
              />

              <DocumentImage
                title="Back of ID"
                kycId={kyc.id}
                type="back"
                available={Boolean(kyc.id_back)}
              />

              <DocumentImage
                title="Selfie"
                kycId={kyc.id}
                type="selfie"
                available={Boolean(kyc.selfie)}
              />
            </div>
          </section>

          {/* Review information */}
          <section className="rounded-xl border p-5">
            <SectionHeading>Review Information</SectionHeading>

            <div className="grid gap-4 sm:grid-cols-2">
              <Info
                label="Reviewed By"
                value={kyc.reviewed_by?.name}
              />
              <Info label="Admin Note" value={kyc.admin_note} />
              <Info
                label="Rejection Reason"
                value={kyc.rejection_reason}
              />
              <Info label="Reject Code" value={kyc.reject_code} />
            </div>
          </section>

          {/* Timeline */}
          <section className="rounded-xl border p-5">
            <SectionHeading>Timeline</SectionHeading>

            <div className="grid gap-4 sm:grid-cols-2">
              <Info label="Created At" value={kyc.created_at} />
              <Info label="Reviewed At" value={kyc.reviewed_at} />
              <Info label="Approved At" value={kyc.approved_at} />
              <Info label="Rejected At" value={kyc.rejected_at} />
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 flex-wrap justify-end gap-3 border-t bg-white p-4 sm:p-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Close
          </button>

          {kyc.status !== "approved" && (
            <button
              type="button"
              onClick={() => onApprove(kyc)}
              className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white transition hover:bg-green-700"
            >
              Approve
            </button>
          )}

          {kyc.status !== "rejected" && (
            <button
              type="button"
              onClick={() => onReject(kyc)}
              className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white transition hover:bg-red-700"
            >
              Reject
            </button>
          )}
        </footer>
      </aside>
    </>
  );
}

function SectionHeading({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <h3 className="mb-4 text-lg font-semibold text-gray-900">
      {children}
    </h3>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value?: string | number | boolean | null;
}) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "-"
      : typeof value === "boolean"
        ? value
          ? "Yes"
          : "No"
        : String(value);

  return (
    <div className="min-w-0">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 break-words font-medium text-gray-900">
        {displayValue}
      </p>
    </div>
  );
}

function DocumentImage(props: {
  title: string;
  kycId: number;
  type: "front" | "back" | "selfie";
  available: boolean;
}) {
  return <DocumentPreview {...props} />;
}
