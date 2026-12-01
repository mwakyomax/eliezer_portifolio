import React, { useState } from 'react';
import { Layers, Plus, Edit, Trash2, CheckCircle2 } from 'lucide-react';
import { Service } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface ServicesTabProps {
  services: Service[];
  onOpenNewService: () => void;
  onEditService: (service: Service) => void;
  onDeleteService: (id: string) => void;
}

export const ServicesTab: React.FC<ServicesTabProps> = ({
  services,
  onOpenNewService,
  onEditService,
  onDeleteService,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Services & Engineering Solutions
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {services.length} offerings
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Specify technical services, system architecture deliverables, and consulting solutions.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewService}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Service</span>
        </button>
      </div>

      {services.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <Layers className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No services configured</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Define the engineering solutions you offer.
          </p>
          <button
            type="button"
            onClick={onOpenNewService}
            className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
          >
            Add Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service) => {
            const id = service._id || service.id;
            const imgSrc = resolveMediaUrl(service.image);
            const hasImage = Boolean(imgSrc) && !failedImages[id];

            return (
              <article
                key={id}
                className="p-6 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center group-hover:bg-[#761A30] group-hover:text-white transition-colors">
                      <Layers className="w-4.5 h-4.5" aria-hidden="true" />
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => onEditService(service)}
                        className="p-1.5 rounded-lg bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                        title="Edit Service"
                        aria-label={`Edit ${service.title}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteService(id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        title="Delete Service"
                        aria-label={`Delete ${service.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {hasImage && (
                    <div className="rounded-xl overflow-hidden aspect-[16/9] bg-[#FAF8F9] border border-[#EFE9EB]">
                      <img
                        src={imgSrc}
                        alt={service.title}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [id]: true }))}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div>
                    <h3 className="font-serif font-bold text-base text-[#18181B] group-hover:text-[#761A30] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs text-[#52525B] leading-relaxed mt-1">
                      {service.description}
                    </p>
                  </div>

                  {Array.isArray(service.features) && service.features.length > 0 && (
                    <div className="pt-3 border-t border-[#F1EBEB] space-y-1.5">
                      {service.features.map((feat: string, i: number) => (
                        <div key={i} className="flex items-center space-x-2 text-xs text-[#52525B]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
