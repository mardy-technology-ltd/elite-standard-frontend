"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { DEFAULT_SUB_KEY_ACTIONS } from "@/lib/mockData";
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
  FaCheck,
  FaCheckCircle,
  FaHourglassHalf,
  FaThumbsUp,
} from "react-icons/fa";

export interface ContactSubServiceOption {
  slug: string;
  title: string;
  parentTitle: string;
  category: string;
  enabledKeyActions: string[];
}

interface ContactClientProps {
  subServiceOptions?: ContactSubServiceOption[];
  initialSubSlug?: string;
}

// Zod Validation Schema matching Sub-Service BOQ Form
const quoteSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  company: z.string().optional(),
  targetSolution: z.string().min(1, "Please select a target solution / system scope"),
  targetedSector: z.string().min(1, "Please select a targeted sector"),
  message: z.string().min(10, "Please provide some project details"),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

export default function ContactClient({
  subServiceOptions = [],
  initialSubSlug,
}: ContactClientProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState<string>("");
  const [selectedActions, setSelectedActions] = useState<string[]>([]);

  const matchedInitialOption = useMemo(() => {
    if (!initialSubSlug) return undefined;
    const target = initialSubSlug.trim().toLowerCase();
    return subServiceOptions.find(
      (opt) => opt.slug.toLowerCase() === target || opt.title.toLowerCase() === target
    );
  }, [initialSubSlug, subServiceOptions]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      company: "",
      targetSolution: matchedInitialOption?.slug || "",
      targetedSector: "",
      message: "",
    },
  });

  const selectedSolutionSlug = watch("targetSolution");

  const selectedSubOption = useMemo(
    () => subServiceOptions.find((opt) => opt.slug === selectedSolutionSlug),
    [subServiceOptions, selectedSolutionSlug]
  );

  const groupedSubServices = useMemo(() => {
    const groups: Array<{ parentTitle: string; items: ContactSubServiceOption[] }> = [];
    const groupMap = new Map<string, ContactSubServiceOption[]>();

    for (const opt of subServiceOptions) {
      const label = opt.parentTitle || "Engineering Solutions";
      let bucket = groupMap.get(label);
      if (!bucket) {
        bucket = [];
        groupMap.set(label, bucket);
        groups.push({ parentTitle: label, items: bucket });
      }
      bucket.push(opt);
    }

    return groups;
  }, [subServiceOptions]);

  const availableKeyActions = useMemo(() => {
    if (selectedSubOption && selectedSubOption.enabledKeyActions.length > 0) {
      return selectedSubOption.enabledKeyActions;
    }
    return DEFAULT_SUB_KEY_ACTIONS.map((a) => a.title);
  }, [selectedSubOption]);

  useEffect(() => {
    setSelectedActions((prev) => prev.filter((item) => availableKeyActions.includes(item)));
  }, [availableKeyActions]);

  const toggleAction = (title: string) => {
    setSelectedActions((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const onSubmit = async (data: QuoteFormValues) => {
    setIsSubmitting(true);
    const solutionTitle = selectedSubOption?.title || data.targetSolution;
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.fullName,
          email: data.email,
          phone: data.phone,
          facility: data.company?.trim() || null,
          productName: `Sub-Service: ${solutionTitle} | Sector: ${data.targetedSector}`,
          type: "quotation",
          message: `Target Solution: ${solutionTitle}\nTargeted Sector: ${data.targetedSector}\n\n${data.message}${
            selectedActions.length > 0
              ? `\n\nSelected Required Actions: ${selectedActions.join(", ")}`
              : ""
          }`,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to submit inquiry");
      }

      setSubmittedTitle(solutionTitle);
      setSubmitSuccess(true);
      setSelectedActions([]);
      reset({
        fullName: "",
        email: "",
        phone: "",
        company: "",
        targetSolution: matchedInitialOption?.slug || "",
        targetedSector: "",
        message: "",
      });
    } catch (err: any) {
      console.error("Submission error:", err);
      alert(err.message || "Failed to submit inquiry. Please try again or call our direct helpline.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* 1. Header Banner */}
      <section className="bg-brand-950 text-white py-16 sm:py-24 relative overflow-hidden">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f1e36_1px,transparent_1px),linear-gradient(to_bottom,#0f1e36_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 flex flex-col items-center gap-4">
          <span className="text-xs font-extrabold uppercase tracking-widest text-accent bg-brand-900/60 px-4.5 py-1.5 rounded-full border border-brand-800 shadow-sm">
            Contact & BOQ Request
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight">
            Connect With Our Engineering Team
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-2xl leading-relaxed">
            Have a project in mind or need an official BOQ estimation? Send us your requirements, and our MEP experts will get back to you within 24 hours.
          </p>
        </div>
      </section>

      {/* 2. Info Cards Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-16 relative z-20 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Head Office */}
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-lg flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-brand-900 text-accent flex items-center justify-center shrink-0 shadow-sm">
              <FaMapMarkerAlt className="text-xl" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="font-heading font-extrabold text-brand-950 text-base">Head Office Address</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                House: 187/9, Kamal Soroni Road, Amtola, Dhaka-1216, Bangladesh.
              </p>
              <a
                href="https://www.google.com/maps/place/Elite+Standard+Limited/@23.7838464,90.3681456,17z/data=!3m1!4b1!4m6!3m5!1s0x3755c10060269aab:0xd3a19e7a429e98f2!8m2!3d23.7838464!4d90.3681456!16s%2Fg%2F11mykpd0b9?entry=ttu&g_ep=EgoyMDI2MDkwMi4wIKXMDSoASAFQAw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-brand-800 hover:text-accent mt-1 transition-colors self-start flex items-center gap-1 group/map"
              >
                <span>View on Google Maps</span>
                <span className="group-hover/map:translate-x-1 transition-transform">&rarr;</span>
              </a>
            </div>
          </motion.div>

          {/* Card 2: Contact Numbers & Email */}
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-lg flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-brand-900 text-accent flex items-center justify-center shrink-0 shadow-sm">
              <FaPhoneAlt className="text-xl" />
            </div>
            <div className="flex flex-col gap-1.5 w-full">
              <h3 className="font-heading font-extrabold text-brand-950 text-base">Helpline & Email</h3>
              <div className="flex flex-col gap-1 text-slate-600 text-xs sm:text-sm">
                <a
                  href="tel:+8801313663311"
                  className="hover:text-accent transition-colors font-medium flex items-center gap-1.5"
                >
                  <span>+880 1313-663311</span>
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 uppercase">Active</span>
                </a>
                <a
                  href="mailto:elitestandardlimited@gmail.com"
                  className="hover:text-accent transition-colors block break-all"
                >
                  elitestandardlimited@gmail.com
                </a>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Business Hours */}
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-lg flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-brand-900 text-accent flex items-center justify-center shrink-0 shadow-sm">
              <FaClock className="text-xl" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="font-heading font-extrabold text-brand-950 text-base">Business Hours</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Saturday – Thursday:<br />
                <span className="font-semibold text-brand-950">9:00 AM – 6:00 PM</span>
              </p>
              <span className="text-slate-400 text-[10px] sm:text-xs font-semibold block mt-1">
                Friday &bull; Closed
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2.5. Director Consultation & Emergency Support Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="bg-white p-8 sm:p-10 rounded-[32px] border border-slate-200/80 shadow-lg">
          <div className="text-center max-w-2xl mx-auto mb-10 flex flex-col items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-accent bg-brand-950 px-3 py-1 rounded-full border border-brand-900 shadow-sm">
              Direct Access
            </span>
            <h2 className="font-heading font-extrabold text-brand-950 text-xl sm:text-2xl text-center">
              Director Consultations & Emergency Support
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              Book a direct online consultation session or request urgent emergency dispatch.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Mechanical Department */}
            <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200/80 flex flex-col gap-4 justify-between hover:border-blue-900/20 hover:bg-white hover:shadow-md transition-all group">
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md self-start border border-blue-100">
                  Mechanical Division
                </span>
                <h4 className="font-heading font-bold text-sm text-brand-950 mt-1 leading-snug">
                  Free online schedule with Director of Mechanical Solution
                </h4>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Discuss cleanroom HVAC designs, industrial air filtration, and boiler/chiller utility integration.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/60">
                <a
                  href="/contact?type=meeting-mech"
                  className="w-full text-center bg-brand-950 hover:bg-brand-900 text-white font-bold text-[11px] py-2.5 rounded-lg transition-colors border border-brand-950 shadow-sm"
                >
                  Schedule Consultation
                </a>
                <a
                  href="tel:+8801313663311"
                  className="w-full text-center bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-bold text-[11px] py-2.5 rounded-lg transition-all border border-blue-200/80"
                >
                  Emergency Call
                </a>
              </div>
            </div>

            {/* Electrical Department */}
            <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200/80 flex flex-col gap-4 justify-between hover:border-brand-900/20 hover:bg-white hover:shadow-md transition-all group">
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-brand-950 bg-brand-50 px-2.5 py-1 rounded-md self-start border border-brand-100">
                  Electrical Division
                </span>
                <h4 className="font-heading font-bold text-sm text-brand-950 mt-1 leading-snug">
                  Free online schedule with Director of Electrical Solution
                </h4>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Discuss compact BBT runs, power factor optimization (PFI), substations, and VFD motor panels.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/60">
                <a
                  href="/contact?type=meeting-elec"
                  className="w-full text-center bg-brand-950 hover:bg-brand-900 text-white font-bold text-[11px] py-2.5 rounded-lg transition-colors border border-brand-950 shadow-sm"
                >
                  Schedule Consultation
                </a>
                <a
                  href="tel:+8801313663311"
                  className="w-full text-center bg-brand-50 hover:bg-brand-900 hover:text-white text-brand-950 font-bold text-[11px] py-2.5 rounded-lg transition-all border border-brand-200/80"
                >
                  Emergency Call
                </a>
              </div>
            </div>

            {/* Plumbing Department */}
            <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200/80 flex flex-col gap-4 justify-between hover:border-amber-900/20 hover:bg-white hover:shadow-md transition-all group">
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md self-start border border-amber-100">
                  Plumbing Division
                </span>
                <h4 className="font-heading font-bold text-sm text-brand-950 mt-1 leading-snug">
                  Free online schedule with Director of Plumbing Solution
                </h4>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Discuss storm-water harvesting networks, industrial ETP/STP/RO water treatment plants, and hydro-booster setups.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/60">
                <a
                  href="/contact?type=meeting-plumb"
                  className="w-full text-center bg-brand-950 hover:bg-brand-900 text-white font-bold text-[11px] py-2.5 rounded-lg transition-colors border border-brand-950 shadow-sm"
                >
                  Schedule Consultation
                </a>
                <a
                  href="tel:+8801313663311"
                  className="w-full text-center bg-amber-50 hover:bg-amber-600 hover:text-white text-amber-700 font-bold text-[11px] py-2.5 rounded-lg transition-all border border-amber-200/80"
                >
                  Emergency Call
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Form & Map Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form (7/12 width on large screen) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-9 border border-slate-200 shadow-lg relative overflow-hidden">
            <div className="mb-6 pb-4 border-b border-slate-100 flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-md border border-emerald-100 self-start">
                Quick Quotation
              </span>
              <h2 className="font-heading font-extrabold text-brand-950 text-xl sm:text-2xl">
                Request Technical BOQ &amp; Proposal
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm">
                {selectedSubOption ? (
                  <>
                    Submit your project specifications to receive an engineered bill of quantities (BOQ) and price estimate for{" "}
                    <strong>{selectedSubOption.title}</strong>.
                  </>
                ) : (
                  "Submit your project specifications to receive an engineered bill of quantities (BOQ) and price estimate."
                )}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!submitSuccess ? (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit(onSubmit)}
                  className="flex flex-col gap-4 text-xs sm:text-sm"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-700 text-xs">Full Name *</label>
                      <input
                        type="text"
                        {...register("fullName")}
                        placeholder="e.g. Engr. Tanvir Ahmed"
                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all"
                      />
                      {errors.fullName && (
                        <span className="text-red-500 text-[11px] font-semibold">{errors.fullName.message}</span>
                      )}
                    </div>

                    {/* Email Address */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-700 text-xs">Corporate Email *</label>
                      <input
                        type="email"
                        {...register("email")}
                        placeholder="tanvir@company.com"
                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all"
                      />
                      {errors.email && (
                        <span className="text-red-500 text-[11px] font-semibold">{errors.email.message}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Phone Number */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-700 text-xs">Contact Number *</label>
                      <input
                        type="tel"
                        {...register("phone")}
                        placeholder="+880 17XXXXXXXX"
                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all"
                      />
                      {errors.phone && (
                        <span className="text-red-500 text-[11px] font-semibold">{errors.phone.message}</span>
                      )}
                    </div>

                    {/* Company */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-slate-700 text-xs">Company / Facility (Optional)</label>
                      <input
                        type="text"
                        {...register("company")}
                        placeholder="Elite Apparels & Textiles Ltd."
                        className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  {/* Target Solution / System Scope Dropdown (All Active Sub-Services) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-700 text-xs">
                      Target Solution / System Scope *
                    </label>
                    <select
                      {...register("targetSolution")}
                      className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all font-medium text-slate-800"
                    >
                      <option value="">Select a Target Solution / Sub-Service</option>
                      {groupedSubServices.map((group) => (
                        <optgroup key={group.parentTitle} label={group.parentTitle}>
                          {group.items.map((opt) => (
                            <option key={opt.slug} value={opt.slug}>
                              {opt.title}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {errors.targetSolution && (
                      <span className="text-red-500 text-[11px] font-semibold">{errors.targetSolution.message}</span>
                    )}
                  </div>

                  {/* Targeted Sector Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-700 text-xs">
                      Targeted Sector *
                    </label>
                    <select
                      {...register("targetedSector")}
                      className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all font-medium text-slate-800"
                    >
                      <option value="">Select a Targeted Sector</option>
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Industrial">Industrial</option>
                    </select>
                    {errors.targetedSector && (
                      <span className="text-red-500 text-[11px] font-semibold">{errors.targetedSector.message}</span>
                    )}
                  </div>

                  {/* Required Engineering Actions (Tick Marks) */}
                  {availableKeyActions.length > 0 && (
                    <div className="flex flex-col gap-2 pt-1 pb-1">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-slate-700 text-xs">
                          Required Key Actions (Select to customize scope):
                        </label>
                        <span className="text-[11px] font-semibold text-blue-600">
                          {selectedActions.length} of {availableKeyActions.length} selected
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {availableKeyActions.map((title) => {
                          const isChecked = selectedActions.includes(title);
                          return (
                            <button
                              key={title}
                              type="button"
                              onClick={() => toggleAction(title)}
                              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                                isChecked
                                  ? "bg-blue-50/80 border-blue-500/80 text-blue-950 font-bold shadow-xs"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                              }`}
                            >
                              <div
                                className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                                  isChecked
                                    ? "bg-blue-600 text-white"
                                    : "border border-slate-300 bg-white"
                                }`}
                              >
                                {isChecked && <FaCheck className="text-[9px]" />}
                              </div>
                              <span className="text-xs truncate">{title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Technical Details & Specifications */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-slate-700 text-xs">Technical Details &amp; Specifications *</label>
                    <textarea
                      rows={3}
                      {...register("message")}
                      placeholder={
                        selectedSubOption
                          ? `e.g. Project capacity, site location, required flow rate / load, or specific technical requirements for ${selectedSubOption.title}...`
                          : "e.g. Project capacity, site location, required flow rate / load, or specific technical requirements..."
                      }
                      className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:bg-white transition-all resize-none"
                    />
                    {errors.message && (
                      <span className="text-red-500 text-[11px] font-semibold">{errors.message.message}</span>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-brand-950 hover:bg-accent hover:text-brand-950 text-white font-extrabold py-3.5 rounded-xl transition-all flex justify-center items-center gap-2 shadow-lg active:scale-95 text-sm mt-2 disabled:opacity-75 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <FaHourglassHalf className="animate-spin text-sm" />
                        <span>Generating Proposal...</span>
                      </>
                    ) : (
                      <span>Request Engineered BOQ Proposal</span>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.div
                  key="success-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center text-center p-8 bg-emerald-50 rounded-2xl border border-emerald-200 my-4"
                >
                  <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-3 shadow-md text-xl">
                    <FaThumbsUp />
                  </div>
                  <h3 className="font-heading font-extrabold text-emerald-950 text-base sm:text-lg mb-1">
                    Inquiry Received Successfully!
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed mb-5 max-w-md">
                    Thank you for reaching out
                    {submittedTitle ? (
                      <>
                        {" "}
                        regarding <strong>{submittedTitle}</strong>
                      </>
                    ) : null}
                    . Our senior engineering estimator will analyze your requirement and contact you within 24 hours.
                  </p>
                  <button
                    onClick={() => setSubmitSuccess(false)}
                    className="text-xs sm:text-sm bg-white text-emerald-900 border border-emerald-300 font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-100 transition-colors shadow-sm"
                  >
                    Submit Another Inquiry
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Google Map (5/12 width) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-lg overflow-hidden flex flex-col">
              <div className="px-4 py-3 flex items-center gap-2 border-b border-slate-100 mb-3.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                <h3 className="font-heading font-extrabold text-xs sm:text-sm text-brand-950 uppercase tracking-wider">
                  Head Office Map View
                </h3>
              </div>

              {/* Embedded Interactive Iframe */}
              <div className="w-full h-[320px] sm:h-[400px] rounded-2xl overflow-hidden border border-slate-200 relative shadow-inner">
                <iframe
                  title="Elite Standard Limited head office map locator"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.1098679058694!2d90.36557067602419!3d23.783851288289457!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c10060269aab%3A0xd3a19e7a429e98f2!2sElite%20Standard%20Limited!5e0!3m2!1sen!2sbd!4v1710000000000!5m2!1sen!2sbd"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0"
                />
              </div>
            </div>

            {/* Quality Commitment Callout */}
            <div className="bg-brand-950 text-white p-8 rounded-3xl border border-brand-900 flex flex-col gap-3 relative overflow-hidden shadow-lg">
              <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-accent/10 rounded-full blur-xl" />
              <h4 className="font-heading font-extrabold text-sm text-accent uppercase tracking-wider">
                Engineering Integrity
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Elite Standard Limited operates under strict engineering specifications. All MEP design schematics and BOQ estimates are compiled in accordance with standard engineering guidelines.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
