import React, { useState } from 'react';
import { Award, Plus, Edit, Trash2 } from 'lucide-react';
import { Certification } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface CertificationsTabProps {
  certifications: Certification[];
  onOpenNewCertification: () => void;
  onEditCertification: (cert: Certification) => void;
  onDeleteCertification: (id: string) => void;
}

export const CertificationsTab: React.FC<CertificationsTabProps> = ({
  certifications,
  onOpenNewCertification,
  onEditCertification,
  onDeleteCertification,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Certifications & Credentials
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {certifications.length} certificates
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Display verified industry qualifications across Cisco, AWS, Google, and Oracle.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewCertification}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Certification</span>
        </button>
      </div>

      {certifications.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <Award className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No certifications listed</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Add your Cisco, cloud, or programming credentials.
          </p>
          <button
            type="button"
            onClick={onOpenNewCertification}
            className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
          >
            Add Certification
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {certifications.map((cert) => {
            const id = cert._id || cert.id;
            const imgSrc = resolveMediaUrl(cert.image);
            const hasImage = Boolean(imgSrc) && !failedImages[id];

            return (
              <article
                key={id}
                className="p-6 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    {hasImage ? (
                      <img
                        src={imgSrc}
                        alt={cert.name}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [id]: true }))}
                        className="w-11 h-11 rounded-xl object-cover border border-[#EAE3E5]"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center">
                        <Award className="w-5 h-5" aria-hidden="true" />
                      </div>
                    )}

                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => onEditCertification(cert)}
                        className="p-1.5 rounded-lg bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                        title="Edit Certification"
                        aria-label={`Edit ${cert.name}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCertification(id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        title="Delete Certification"
                        aria-label={`Delete ${cert.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-base text-[#18181B] group-hover:text-[#761A30] transition-colors">
                      {cert.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#761A30] mt-0.5">
                      {cert.issuer}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F1EBEB] flex items-center justify-between text-[11px] text-[#71717A] tabular-nums">
                  <span>Issued {cert.issueDate}</span>
                  {cert.expirationDate && <span>Expires {cert.expirationDate}</span>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
