import { useState, useEffect, useRef, ChangeEvent, FormEvent } from 'react';
import { CATEGORIES } from '../data';
import { Check, Mail, Phone, MapPin, Loader2 } from 'lucide-react';
import { INQUIRY_ERRORS, submitInquiry } from '../lib/inquiry';

interface ContactFormProps {
  preselectedCategoryId?: string;
}

export default function ContactForm({ preselectedCategoryId }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    category: '',
    message: '',
    website: ''
  });
  const [reference, setReference] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const sending = useRef(false); // blocks a second click in the same tick, before the button re-renders
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (preselectedCategoryId) {
      setFormData(prev => ({ ...prev, category: preselectedCategoryId }));
    }
  }, [preselectedCategoryId]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (validationError) setValidationError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending.current) return;

    // Quick validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setValidationError('Please fill out all required fields: Name, Email, and Message.');
      return;
    }
    setValidationError('');

    sending.current = true;
    setIsSubmitting(true);
    const categoryName = CATEGORIES.find(category => category.id === formData.category)?.name ?? '';
    const result = await submitInquiry({ ...formData, category: categoryName });
    sending.current = false;
    setIsSubmitting(false);
    if (result.ok === false) {
      setValidationError(INQUIRY_ERRORS[result.reason]);
      return;
    }
    setReference(result.reference);
    setIsSubmitted(true);
  };

  return (
    <section id="contact" className="py-24 bg-[#343C45] text-white border-t border-white/10 relative overflow-hidden">
      {/* Background graphic elements */}
      <div className="absolute right-0 bottom-0 w-[400px] h-[400px] bg-[#F3A487]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute left-0 top-0 w-[300px] h-[300px] bg-[#A7AFB7]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* Left Column: Information */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <span className="text-[#F3A487] font-display font-medium text-xs tracking-widest block uppercase">
                GET IN TOUCH
              </span>
              <h2 className="font-display font-bold text-4xl sm:text-5xl leading-none text-white tracking-tight uppercase">
                REQUEST A QUOTE
              </h2>
              <div className="h-1 w-20 bg-[#F3A487]" />
              <p className="text-white/80 text-base leading-relaxed max-w-lg">
                Need bulk pricing or specialized instrumentation? Our technical sales team is ready to assist.
              </p>
            </div>

            {/* Contact Details List (vertical with white icons and text) */}
            <div className="space-y-6 pt-2">
              <div className="flex items-center space-x-4">
                <div id="contact-headquarters" className="p-3 bg-white/10 border border-white/20 rounded-lg text-white">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs tracking-wider text-[#F3A487] uppercase">
                    HEADQUARTERS
                  </h4>
                  <p className="text-white text-sm mt-0.5 font-medium">Sudan - Port Sudan - Aljamaa St</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div id="contact-phone" className="p-3 bg-white/10 border border-white/20 rounded-lg text-white">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs tracking-wider text-[#F3A487] uppercase">
                    PHONE
                  </h4>
                  <a href="tel:+249906069191" className="text-white text-sm hover:text-[#F3A487] transition-colors mt-0.5 font-medium block"><bdi>+249 9060 691 91</bdi></a>
                  <a href="tel:+249912846141" className="text-white text-sm hover:text-[#F3A487] transition-colors mt-0.5 font-medium block"><bdi>+249 9128 461 41</bdi></a>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div id="contact-email" className="p-3 bg-white/10 border border-white/20 rounded-lg text-white">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-xs tracking-wider text-[#F3A487] uppercase">
                    EMAIL
                  </h4>
                  <a href="mailto:Info@quartzite-ts.com" className="text-white text-sm hover:text-[#F3A487] transition-colors mt-0.5 font-medium block">
                    Info@quartzite-ts.com
                  </a>
                </div>
              </div>
            </div>

            {/* Micro warning */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-lg text-xs text-white/50 leading-relaxed">
              * Official quotation packets will be issued in PDF format with transparent sea/air postage delivery charges. For emergency requests, label your message as <strong className="text-white/80">"CRITICAL SUPPLY"</strong>.
            </div>
          </div>

          {/* Right Column: Clean White Card with inputs */}
          <div className="lg:col-span-7">
            <div className="bg-white text-[#343C45] p-8 md:p-10 rounded-2xl shadow-2xl border border-black/5">
              {isSubmitted ? (
                <div className="py-12 text-center space-y-6 animate-fade-in">
                  <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-100">
                    <Check className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-2xl uppercase tracking-tight text-[#343C45]">
                      Inquiry Received
                    </h3>
                    <p className="text-[#343C45]/70 text-sm max-w-md mx-auto font-sans">
                      Thank you! Your quotation request file has been logged into our sales queue. A technical sales engineer will contact you at <span className="font-semibold text-[#343C45]">{formData.email}</span> within 24 hours.
                    </p>
                  </div>
                  <div className="border-t border-black/5 pt-6 max-w-sm mx-auto text-xs text-black/40">
                    {reference && <>Reference: <span className="font-mono text-black/60">{reference}</span></>}
                  </div>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setReference(null);
                      setFormData({
                        name: '',
                        company: '',
                        email: '',
                        phone: '',
                        category: '',
                        message: '',
                        website: ''
                      });
                    }}
                    className="mt-4 px-6 py-2.5 bg-[#343C45] hover:bg-[#505A64] text-white font-sans text-xs font-bold tracking-wider rounded uppercase transition-colors pointer-events-auto cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="relative space-y-6">
                  {/* Validation Error banner inside page context */}
                  {validationError && (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-600 font-semibold animate-fade-in uppercase">
                      * {validationError}
                    </div>
                  )}

                  {/* Two column grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label htmlFor="name" className="block text-xs font-bold font-display uppercase tracking-widest text-[#343C45]/60">
                        NAME <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="name"
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="w-full bg-black/5 border border-black/10 focus:border-[#343C45] focus:ring-1 focus:ring-[#343C45] rounded-lg px-4 py-3 text-sm text-[#343C45] outline-none transition-all placeholder:text-black/30"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="company" className="block text-xs font-bold font-display uppercase tracking-widest text-[#343C45]/60">
                        COMPANY
                      </label>
                      <input
                        id="company"
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Mining Corp Ltd"
                        className="w-full bg-black/5 border border-black/10 focus:border-[#343C45] focus:ring-1 focus:ring-[#343C45] rounded-lg px-4 py-3 text-sm text-[#343C45] outline-none transition-all placeholder:text-black/30"
                      />
                    </div>
                  </div>

                  {/* Two column grid email + phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="block text-xs font-bold font-display uppercase tracking-widest text-[#343C45]/60">
                        EMAIL <span className="text-rose-600">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        className="w-full bg-black/5 border border-black/10 focus:border-[#343C45] focus:ring-1 focus:ring-[#343C45] rounded-lg px-4 py-3 text-sm text-[#343C45] outline-none transition-all placeholder:text-black/30"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="phone" className="block text-xs font-bold font-display uppercase tracking-widest text-[#343C45]/60">
                        PHONE
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+1 234 567 890"
                        className="w-full bg-black/5 border border-black/10 focus:border-[#343C45] focus:ring-1 focus:ring-[#343C45] rounded-lg px-4 py-3 text-sm text-[#343C45] outline-none transition-all placeholder:text-black/30"
                      />
                    </div>
                  </div>

                  {/* Dropdown Product Interest */}
                  <div className="space-y-1.5">
                    <label htmlFor="category" className="block text-xs font-bold font-display uppercase tracking-widest text-[#343C45]/60">
                      PRODUCT INTEREST
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full bg-black/5 border border-black/10 focus:border-[#343C45] focus:ring-1 focus:ring-[#343C45] rounded-lg px-4 py-3 text-sm text-[#343C45] outline-none transition-all"
                    >
                      <option value="" className="text-black/60">Select a category...</option>
                      {CATEGORIES.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Textarea Message */}
                  <div className="space-y-1.5">
                    <label htmlFor="message" className="block text-xs font-bold font-display uppercase tracking-widest text-[#343C45]/60">
                      MESSAGE <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={4}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us about your requirements..."
                      className="w-full bg-black/5 border border-black/10 focus:border-[#343C45] focus:ring-1 focus:ring-[#343C45] rounded-lg px-4 py-3 text-sm text-[#343C45] outline-none transition-all placeholder:text-black/30 resize-none"
                    />
                  </div>

                  {/* Honeypot: hidden from people, filled in by bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Leave this field empty</label>
                    <input id="website" type="text" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
                  </div>

                  <p className="text-xs text-[#343C45]/50">
                    By sending this request you agree that Quartzite Trading Services may contact you about it and keep your details to prepare a quotation.
                  </p>

                  {/* Submit Button - Dark Navy Background, White Text, full width */}
                  <button
                    id="quote-submit-btn"
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="w-full disabled:opacity-70 disabled:cursor-not-allowed bg-[#F3A487] hover:bg-[#E78F72] text-[#343C45] font-display font-semibold py-4 px-6 tracking-widest uppercase rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center space-x-2 shadow-lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>PROCESSING...</span>
                      </>
                    ) : (
                      <span>SUBMIT REQUEST</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
