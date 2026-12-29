import React, { useEffect, useRef } from 'react';
import { 
  MapPin, 
  Calendar as CalendarIcon,
  Clock,
  Sparkles, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  X,
  Smartphone,
  Mail,
  UserCheck
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  nextBookingStep,
  previousBookingStep,
  resetBookingForm,
  setBookingField,
  setBookingSelection,
  setBookingSubmitting,
  setBookingSuccess
} from '../store/bookingSlice';
import type { BookingWidgetProps } from '../types';
import { MOCK_SERVICES } from '../data/treatmentsData';
import { branchWhatsAppUrl } from '../data/contact';

const BRANCHES = [
  { id: 'trivandrum', name: 'Pattom, Trivandrum', address: 'Opp. Vydyuthi Bhavan, Pattom' },
  { id: 'bangalore', name: 'Whitefield, Bangalore', address: '2nd Floor, ACE Odyssey, Graphite India Main Road, Mahadevapura' }
];

const CATEGORY_DEFINITIONS = [
  { id: 'skin', name: 'Skin Care' },
  { id: 'hair', name: 'Hair & Scalp' },
  { id: 'laser', name: 'Laser & RF' },
  { id: 'aesthetics', name: 'Cosmetic Aesthetics' }
];

const CATEGORIES = CATEGORY_DEFINITIONS.map((cat) => ({
  id: cat.id,
  name: cat.name,
  services: MOCK_SERVICES
    .filter((t) => t.category === cat.id && t.active !== false)
    .map((t) => ({
      id: t.id,
      name: t.name,
      branch: t.branch
    }))
}));

/** Opening and closing hour (24h) of each clinic */
const CLINIC_HOURS: Record<string, { weekday: [number, number]; sunday: [number, number] }> = {
  trivandrum: { weekday: [8, 20], sunday: [9, 14] },
  bangalore: { weekday: [10, 20], sunday: [10, 14] }
};

/** Half-hour slots within the clinic's hours on that day. Same labels as the admin panel. */
const getTimeSlots = (branch: string, date: string): string[] => {
  const isSunday = date !== '' && new Date(`${date}T00:00:00`).getDay() === 0;
  const hours = CLINIC_HOURS[branch] ?? CLINIC_HOURS.trivandrum;
  const [open, close] = isSunday ? hours.sunday : hours.weekday;
  return Array.from({ length: (close - open) * 2 }, (_, i) => {
    const hour = open + Math.floor(i / 2);
    const minutes = i % 2 ? '30' : '00';
    return `${String(hour % 12 || 12).padStart(2, '0')}:${minutes} ${hour < 12 ? 'AM' : 'PM'}`;
  });
};

const ALL_SERVICES = CATEGORIES.flatMap((c) => c.services);

export default function BookingWidget({ onClose, initialBranch, initialCategory, initialService }: BookingWidgetProps) {
  const dispatch = useAppDispatch();
  const {
    step,
    branch,
    category,
    service,
    date,
    time,
    patientName,
    patientPhone,
    patientEmail,
    patientNotes,
    bookingId,
    isSuccess,
    submitting
  } = useAppSelector((state) => state.booking);

  const selectedServiceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // 1. Resolve Branch
    const branchValue = initialBranch || 'trivandrum';

    // 2. Resolve Category: prioritize the category that owns initialService
    let resolvedCategory = initialCategory;
    if (initialService) {
      const foundCategory = CATEGORIES.find(c => c.services.some(s => s.id === initialService));
      if (foundCategory) {
        resolvedCategory = foundCategory.id;
      }
    }
    resolvedCategory = resolvedCategory || 'skin';

    // 3. Resolve Service: prioritize initialService if available, otherwise pick first valid for chosen branch
    const catServices = CATEGORIES.find(c => c.id === resolvedCategory)?.services || [];
    const validBranchServices = catServices.filter(s => !s.branch || s.branch === branchValue || s.branch === 'both');
    const resolvedService = (initialService && catServices.some(s => s.id === initialService))
      ? initialService
      : (validBranchServices[0]?.id || catServices[0]?.id || 'dust-allergy-test');

    // 4. If a specific treatment was chosen, start at Step 2 so the user immediately sees it selected!
    dispatch(resetBookingForm({
      step: initialService ? 2 : 1,
      branch: branchValue,
      category: resolvedCategory,
      service: resolvedService
    }));
  }, [dispatch, initialBranch, initialCategory, initialService]);

  // Auto-scroll selected treatment into view when Step 2 renders
  useEffect(() => {
    if (step === 2 && selectedServiceRef.current) {
      selectedServiceRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [step, category, service]);

  // Filtered list (Treatments available at chosen clinic location)
  const categoryServices = CATEGORIES.find(c => c.id === category)?.services || [];
  const availableServices = categoryServices.filter(s => !s.branch || s.branch === branch || s.branch === 'both');

  // Select first service in new category
  const handleCategoryChange = (catId: string) => {
    const rawServices = CATEGORIES.find(c => c.id === catId)?.services || [];
    const validServices = rawServices.filter(s => !s.branch || s.branch === branch || s.branch === 'both');
    const nextService = validServices.length > 0 ? validServices[0].id : (rawServices[0]?.id || service);
    dispatch(setBookingSelection({ category: catId, service: nextService }));
  };

  const handleNext = () => {
    if (step === 3) {
      // Validate patient details
      if (!patientName.trim()) {
        alert('Please enter patient name.');
        return;
      }
      if (!patientPhone.trim() || patientPhone.length < 10) {
        alert('Please enter a valid phone number.');
        return;
      }
    }
    dispatch(nextBookingStep());
  };

  const handleBack = () => {
    dispatch(previousBookingStep());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      alert('Please select a preferred date.');
      return;
    }
    if (!time) {
      alert('Please select a preferred time.');
      return;
    }
    if (!patientName.trim() || !patientPhone.trim() || patientPhone.length < 10) {
      alert('Please fill out patient name and a valid phone number.');
      return;
    }

    dispatch(setBookingSubmitting(true));
    const branchName = BRANCHES.find(b => b.id === branch)?.name || branch;
    const servName = ALL_SERVICES.find(s => s.id === service)?.name || availableServices.find(s => s.id === service)?.name || service;

    fetch(`${API_BASE_URL}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patient_name: patientName,
        patient_phone: patientPhone,
        patient_email: patientEmail,
        branch: branchName,
        type: 'Appointment',
        service_requested: servName,
        preferred_date: date,
        preferred_time: time,
        medical_history: patientNotes
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          dispatch(setBookingSuccess(`YCDC-${data.lead.id}`));
        } else {
          dispatch(setBookingSubmitting(false));
          alert(data.message || 'Error creating appointment reservation.');
        }
      })
      .catch(err => {
        console.error("Error creating booking:", err);
        dispatch(setBookingSubmitting(false));
        alert('Server error occurred. Please try again.');
      });
  };

  // Get tomorrow's date for date picker min value
  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  };

  if (isSuccess) {
    const branchDetail = BRANCHES.find(b => b.id === branch);
    const selectedService = ALL_SERVICES.find(s => s.id === service) || availableServices.find(s => s.id === service);

    return (
      <div className="glass animate-fade-in" style={{ padding: '40px', borderRadius: '12px', border: '1px solid var(--gold-400)' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--gold-100)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: 'var(--gold-600)'
          }}>
            <UserCheck size={36} />
          </div>
          <h3 style={{ fontSize: '2rem', color: 'var(--plum-900)' }}>Request Received</h3>
          <p style={{ color: 'var(--muted-charcoal)', marginTop: '8px' }}>Thank you! Our team will get back to you soon to confirm your appointment.</p>
        </div>

        {/* Elegant Receipt */}
        <div style={{
          background: '#fff',
          border: '1px dashed var(--gold-500)',
          borderRadius: '8px',
          padding: '24px',
          fontFamily: 'var(--font-sans)',
          marginBottom: '30px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', borderBottom: '1px solid #f0edf0', paddingBottom: '12px', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-charcoal)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Receipt ID</span>
              <h5 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--plum-900)' }}>{bookingId}</h5>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-charcoal)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</span>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#8A6A1F', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#B8862D', display: 'inline-block', flexShrink: 0 }}></span>
                We will get back to you soon
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
              <span style={{ color: 'var(--muted-charcoal)', fontSize: '0.9rem', flexShrink: 0 }}>Patient Name</span>
              <span style={{ fontWeight: '500', color: 'var(--charcoal)', textAlign: 'right' }}>{patientName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
              <span style={{ color: 'var(--muted-charcoal)', fontSize: '0.9rem', flexShrink: 0 }}>Branch Clinic</span>
              <span style={{ fontWeight: '500', color: 'var(--charcoal)', textAlign: 'right' }}>{branchDetail?.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
              <span style={{ color: 'var(--muted-charcoal)', fontSize: '0.9rem', flexShrink: 0 }}>Treatment</span>
              <span style={{ fontWeight: '500', color: 'var(--charcoal)', textAlign: 'right' }}>{selectedService?.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f0edf0', paddingTop: '12px', marginTop: '4px' }}>
              <span style={{ color: 'var(--muted-charcoal)', fontSize: '0.9rem' }}>Preferred Date</span>
              <span style={{ fontWeight: '600', color: 'var(--plum-800)' }}>{date}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
              <span style={{ color: 'var(--muted-charcoal)', fontSize: '0.9rem', flexShrink: 0 }}>Preferred Time</span>
              <span style={{ fontWeight: '600', color: 'var(--plum-800)' }}>{time}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button 
            onClick={() => {
              const text = `Hi, I just requested an appointment at YCDC. Receipt ID: ${bookingId}. Name: ${patientName}. Branch: ${branchDetail?.name}. Service: ${selectedService?.name}. Preferred Date: ${date}. Preferred Time: ${time}. Please confirm.`;
              window.open(branchWhatsAppUrl(branch, text), '_blank');
            }} 
            className="btn btn-accent"
          >
            Notify via WhatsApp
          </button>
          {onClose && (
            <button onClick={onClose} className="btn btn-outline" style={{ cursor: 'pointer' }}>
              Close Window
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="glass" style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.22)', background: '#ffffff', display: 'flex', flexDirection: 'column', maxHeight: '88vh' }}>
      {/* Widget Header */}
      <div 
        className="plum-gradient" 
        style={{ 
          background: 'linear-gradient(135deg, #536B4C 0%, #43583E 100%)', 
          padding: 'clamp(14px, 3vw, 20px) clamp(16px, 4vw, 30px)', 
          color: 'white', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexShrink: 0
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#F3E5AB', fontWeight: 'bold' }}>Interactive Booking System</span>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.4rem, 4vw, 1.8rem)', color: '#ffffff', marginTop: '4px', fontWeight: 600 }}>Schedule Appointment</h4>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            style={{ 
              background: 'rgba(255,255,255,0.15)', 
              border: 'none', 
              color: '#ffffff', 
              cursor: 'pointer',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              flexShrink: 0
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div style={{ display: 'flex', height: '4px', backgroundColor: '#E2DCD2', flexShrink: 0 }}>
        <div style={{ 
          width: `${(step / 3) * 100}%`, 
          backgroundColor: '#536B4C', 
          transition: 'width 0.4s ease' 
        }} />
      </div>

      {/* Form Steps (scrollable middle) */}
      <div style={{ padding: 'clamp(16px, 3vw, 22px) clamp(16px, 4vw, 32px)', textAlign: 'left', flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {step === 1 && (
          <div className="animate-fade-in">
            <h5 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: '#536B4C', marginBottom: '16px', fontWeight: 600 }}>
              Step 1: Choose Clinic Location
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {BRANCHES.map((b) => (
                <div 
                  key={b.id}
                  onClick={() => {
                    const catServices = CATEGORIES.find(c => c.id === category)?.services || [];
                    const validServices = catServices.filter(s => !s.branch || s.branch === b.id || s.branch === 'both');
                    const nextService = validServices.some(s => s.id === service)
                      ? service
                      : (validServices[0]?.id || catServices[0]?.id || service);
                    dispatch(setBookingSelection({ branch: b.id, service: nextService }));
                    // The other clinic may not be open at the time already chosen
                    if (time && !getTimeSlots(b.id, date).includes(time)) {
                      dispatch(setBookingField({ field: 'time', value: '' }));
                    }
                  }}
                  style={{
                    padding: '20px',
                    borderRadius: '12px',
                    border: branch === b.id ? '2px solid #536B4C' : '1.5px solid #E2DCD2',
                    backgroundColor: branch === b.id ? 'rgba(83, 107, 76, 0.06)' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    boxShadow: branch === b.id ? '0 4px 14px rgba(83, 107, 76, 0.1)' : 'none'
                  }}
                >
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: branch === b.id ? '#536B4C' : '#E2DCD2',
                    color: branch === b.id ? 'white' : '#565F55',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <MapPin size={20} />
                  </div>
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <h6 style={{ fontSize: '1.05rem', fontWeight: '700', color: branch === b.id ? '#536B4C' : '#242923', marginBottom: '2px' }}>{b.name}</h6>
                    <p style={{ fontSize: '0.85rem', color: '#565F55', margin: 0 }}>{b.address}</p>
                  </div>
                  {branch === b.id && (
                    <div style={{ color: '#536B4C' }}>
                      <Check size={22} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <h5 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: '#536B4C', marginBottom: '16px', fontWeight: 600 }}>
              Step 2: Select Treatment
            </h5>
            <div className="form-group">
              <label className="form-label">Category</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '20px' }}>
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleCategoryChange(c.id)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: category === c.id ? '2px solid #536B4C' : '1.5px solid #E2DCD2',
                      backgroundColor: category === c.id ? '#536B4C' : 'white',
                      color: category === c.id ? 'white' : '#242923',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease',
                      boxShadow: category === c.id ? '0 4px 12px rgba(83, 107, 76, 0.2)' : 'none'
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Available Treatments</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '196px', overflowY: 'auto', paddingRight: '4px' }}>
                {availableServices.map((s) => {
                  const isSelected = service === s.id;
                  return (
                    <div
                      key={s.id}
                      ref={isSelected ? selectedServiceRef : null}
                      onClick={() => dispatch(setBookingSelection({ service: s.id }))}
                      style={{
                        padding: '11px 16px',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #536B4C' : '1.5px solid #E2DCD2',
                        backgroundColor: isSelected ? 'rgba(83, 107, 76, 0.08)' : 'white',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        boxShadow: isSelected ? '0 2px 8px rgba(83, 107, 76, 0.12)' : 'none',
                        flexShrink: 0
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', flex: 1 }}>
                        <Sparkles size={16} style={{ color: isSelected ? '#536B4C' : '#B49A68', flexShrink: 0 }} />
                        <div>
                          <span style={{ fontSize: '0.92rem', fontWeight: isSelected ? '700' : '500', color: isSelected ? '#536B4C' : '#242923', display: 'block', lineHeight: 1.35 }}>
                            {s.name}
                          </span>
                        </div>
                      </div>
                      {isSelected && <Check size={18} style={{ color: '#536B4C', flexShrink: 0, marginLeft: '8px' }} />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h5 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: '#536B4C', marginBottom: '16px', fontWeight: 600 }}>
              Step 3: Contact & Details
            </h5>
            
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                placeholder="Enter patient's full name"
                value={patientName}
                onChange={(e) => dispatch(setBookingField({ field: 'patientName', value: e.target.value }))}
                className="form-input" 
                style={{ width: '100%', boxSizing: 'border-box' }}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '18px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Smartphone size={16} /> Phone Number
                </label>
                <input 
                  type="tel" 
                  placeholder="10-digit number"
                  value={patientPhone}
                  onChange={(e) => dispatch(setBookingField({ field: 'patientPhone', value: e.target.value }))}
                  className="form-input" 
                  style={{ width: '100%', boxSizing: 'border-box' }}
                  pattern="[0-9]{10}"
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={16} /> Email (Optional)
                </label>
                <input 
                  type="email" 
                  placeholder="name@example.com"
                  value={patientEmail}
                  onChange={(e) => dispatch(setBookingField({ field: 'patientEmail', value: e.target.value }))}
                  className="form-input" 
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '18px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="booking-date" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CalendarIcon size={16} /> Preferred Date
                </label>
                <input 
                  id="booking-date"
                  type="date" 
                  min={getMinDate()}
                  value={date}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    dispatch(setBookingField({ field: 'date', value: nextDate }));
                    // Sunday hours are shorter, so drop a time the new day does not offer
                    if (time && !getTimeSlots(branch, nextDate).includes(time)) {
                      dispatch(setBookingField({ field: 'time', value: '' }));
                    }
                  }}
                  className="form-input" 
                  style={{ width: '100%', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="booking-time" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={16} /> Preferred Time
                </label>
                <select
                  id="booking-time"
                  value={time}
                  onChange={(e) => dispatch(setBookingField({ field: 'time', value: e.target.value }))}
                  className="form-select"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                  required
                >
                  <option value="">Select time</option>
                  {getTimeSlots(branch, date).map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Describe Skin / Hair Concerns</label>
              <textarea 
                placeholder="Mention any symptoms, ongoing medications, or specific details..."
                value={patientNotes}
                onChange={(e) => dispatch(setBookingField({ field: 'patientNotes', value: e.target.value }))}
                className="form-textarea"
                style={{ width: '100%', boxSizing: 'border-box', minHeight: '90px' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Pinned Step Navigation Footer */}
      <div style={{ 
        display: 'flex', 
        justifyContent: step > 1 ? 'space-between' : 'flex-end', 
        padding: '14px clamp(16px, 4vw, 32px)', 
        borderTop: '1px solid #E2DCD2',
        backgroundColor: '#FFFFFF',
        flexShrink: 0
      }}>
        {step > 1 && (
          <button 
            type="button" 
            onClick={handleBack} 
            className="btn btn-outline"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
          >
            <ChevronLeft size={16} /> Back
          </button>
        )}
        
        {step < 3 ? (
          <button 
            type="button" 
            onClick={handleNext} 
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
          >
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button 
            type="button" 
            onClick={handleSubmit}
            disabled={submitting}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
          >
            {submitting ? 'Sending...' : 'Request Appointment'} <Check size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
