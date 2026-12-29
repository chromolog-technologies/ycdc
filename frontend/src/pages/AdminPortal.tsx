import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  FileText, 
  MessageSquare, 
  Activity, 
  Image, 
  LogOut, 
  Trash2, 
  Edit, 
  Eye,
  EyeOff,
  Check, 
  AlertTriangle,
  Lock,
  Mail,
  X,
  Star,
  PlusCircle,
  Video,
  FileSpreadsheet,
  Layers,
  Compass,
  LayoutDashboard,
  RefreshCw,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { adminService } from '../services/adminService';
import { leadService } from '../services/leadService';
import StaffAccounts from '../components/StaffAccounts';
import api from '../lib/api';
import { backendAssetUrl } from '../config';
import { playAlertSound } from '../utils/alertSound';
import { NOT_RECORDED, TIME_SLOTS, formatGivenAt, formatSlot } from '../utils/appointments';
import AppointmentsReport from '../components/AppointmentsReport';
import AppointmentSlotEditor from '../components/AppointmentSlotEditor';

// Keep in step with Lead::STATUSES in the backend
const LEAD_STATUSES = ['Pending', 'Contacted', 'Follow-up', 'Appointment Given', 'Not Interested', 'Closed'];

// Day a lead sits on in the calendar: the slot staff gave, otherwise the day the patient asked for
const calendarDate = (lead: any): string | null =>
  lead.appointment_date || (lead.type === 'Appointment' ? lead.preferred_date : null);

export default function AdminPortal() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(localStorage.getItem('ycdc_admin_token'));
  const [user, setUser] = useState<any | null>(JSON.parse(localStorage.getItem('ycdc_admin_user') || 'null'));
  
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Active section tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'crm' | 'doctors' | 'testimonials' | 'treatments' | 'carecategories' | 'gallery' | 'journey' | 'blogs' | 'casestudies' | 'resultarchives' | 'seo' | 'staff'>('dashboard');
  
  // CRM sub-tabs & filters
  const [subCrmTab, setSubCrmTab] = useState<'all' | 'whatsapp' | 'calls' | 'appointments' | 'screenings' | 'contacts' | 'careers'>('all');
  const [crmTempFilter, setCrmTempFilter] = useState<'All' | 'Hot' | 'Warm' | 'Cold'>('All');
  const [crmStatusFilter, setCrmStatusFilter] = useState<string>('All');
  const [crmFollowUpOnly, setCrmFollowUpOnly] = useState<boolean>(false);
  const [crmSearch, setCrmSearch] = useState<string>('');
  const [leadFollowUpDate, setLeadFollowUpDate] = useState('');
  const [leadAssignedTo, setLeadAssignedTo] = useState('');
  const [leadSource, setLeadSource] = useState('Website');
  const [leadTemperature, setLeadTemperature] = useState('Warm');

  // Data lists
  const [leads, setLeads] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [treatments, setTreatments] = useState<any[]>([]);
  const [careCategories, setCareCategories] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [journeyPosts, setJourneyPosts] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [caseStudies, setCaseStudies] = useState<any[]>([]);
  const [resultArchives, setResultArchives] = useState<any[]>([]);
  const [seoConfigs, setSeoConfigs] = useState<any[]>([]);

  // Selection & Modal states
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [leadNotes, setLeadNotes] = useState('');
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotDate, setSlotDate] = useState('');
  const [slotTime, setSlotTime] = useState('');

  // Calendar Year & Month (0-indexed)
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [selectedCalDate, setSelectedCalDate] = useState<string | null>(null);

  // CRUD Forms Inline Toggle States
  const [showDocModal, setShowDocModal] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<any | null>(null); 

  const [showTestimonialModal, setShowTestimonialModal] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState<any | null>(null);

  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [currentTreatment, setCurrentTreatment] = useState<any | null>(null);

  const [showCareCategoryModal, setShowCareCategoryModal] = useState(false);
  const [currentCareCategory, setCurrentCareCategory] = useState<any | null>(null);
  const [careItemsDraft, setCareItemsDraft] = useState<Array<{ title: string; desc: string; serviceId: string }>>([]);

  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [currentGallery, setCurrentGallery] = useState<any | null>(null);

  const [showJourneyModal, setShowJourneyModal] = useState(false);
  const [currentJourneyPost, setCurrentJourneyPost] = useState<any | null>(null);

  const [showBlogModal, setShowBlogModal] = useState(false);
  const [currentBlog, setCurrentBlog] = useState<any | null>(null);

  const [showCaseStudyModal, setShowCaseStudyModal] = useState(false);
  const [currentCaseStudy, setCurrentCaseStudy] = useState<any | null>(null);

  const [showResultArchiveModal, setShowResultArchiveModal] = useState(false);
  const [currentResultArchive, setCurrentResultArchive] = useState<any | null>(null);
  const [archiveImagesDraft, setArchiveImagesDraft] = useState<Array<{ path: string; url?: string; alt: string; caption: string }>>([]);

  const [showSeoModal, setShowSeoModal] = useState(false);
  const [currentSeo, setCurrentSeo] = useState<any | null>(null);

  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [currentAppointment, setCurrentAppointment] = useState<any | null>(null);

  // File references
  const docImageRef = useRef<HTMLInputElement>(null);
  const galleryThumbRef = useRef<HTMLInputElement>(null);
  const galleryVideoRef = useRef<HTMLInputElement>(null);
  const blogImageRef = useRef<HTMLInputElement>(null);
  const beforeImageRef = useRef<HTMLInputElement>(null);
  const afterImageRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (token) {
      loadAllData();
    }
  }, [token, activeTab]);

  // Pick up changes made elsewhere (Laravel panel, other staff) when the user comes back to this page.
  // The reload is silent so an open form is not unmounted and does not lose what was typed.
  const silentReload = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    silentReload.current = async () => {
      if (!token) return;
      setRefreshKey((k) => k + 1);
      await loadAllData(true);
    };
  });
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === 'visible') void silentReload.current();
    };
    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, []);

  const showToastMessage = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Highest lead id seen so far; null until the first load, so old leads never trigger an alert
  const newestLeadId = useRef<number | null>(null);
  const applyLeads = (latest: Array<{ id: number }>, alertOnNew: boolean) => {
    const known = newestLeadId.current;
    const newCount = known === null ? 0 : latest.filter((l) => l.id > known).length;
    newestLeadId.current = Math.max(known ?? 0, ...latest.map((l) => l.id));
    setLeads(latest);
    if (alertOnNew && newCount > 0) {
      showToastMessage(newCount === 1 ? '1 new booking / enquiry received' : `${newCount} new bookings / enquiries received`);
      void playAlertSound();
    }
  };

  // Check for new bookings every minute, also while this tab is in the background.
  // Only the leads are reloaded, so open forms and the selected lead stay as they are.
  const checkNewLeads = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    checkNewLeads.current = async () => {
      if (!token) return;
      try {
        applyLeads(await adminService.getLeads(), true);
      } catch (err) {
        console.error('Error checking for new bookings:', err);
      }
    };
  });
  useEffect(() => {
    const timer = setInterval(() => void checkNewLeads.current(), 60_000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const data = await adminService.login({ email, password });
      localStorage.setItem('ycdc_admin_token', data.token);
      localStorage.setItem('ycdc_admin_user', JSON.stringify(data.user));
      setShowPassword(false);
      setActiveTab('dashboard');
      setToken(data.token);
      setUser(data.user);
      navigate('/admin/dashboard', { replace: true });
      showToastMessage('Successfully logged in!');
    } catch (err: any) {
      console.error(err);
      setLoginError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('ycdc_admin_token');
      localStorage.removeItem('ycdc_admin_user');
      newestLeadId.current = null;
      setToken(null);
      setUser(null);
      navigate('/');
    }
  };

  const loadAllData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      if (activeTab === 'crm' || activeTab === 'dashboard') {
        applyLeads(await adminService.getLeads(), silent);
      } 
      
      if (activeTab === 'doctors') {
        setDoctors(await adminService.getDoctors());
      } 
      
      if (activeTab === 'testimonials') {
        setTestimonials(await adminService.getTestimonials());
      } 
      
      if (activeTab === 'treatments') {
        setTreatments(await adminService.getServices());
      }

      if (activeTab === 'carecategories') {
        setCareCategories(await adminService.getCareCategories());
      } 
      
      if (activeTab === 'gallery') {
        setGallery(await adminService.getGallery());
      }

      if (activeTab === 'journey') {
        setJourneyPosts(await adminService.getJourneyPosts());
      } 
      
      if (activeTab === 'blogs') {
        setBlogs(await adminService.getBlogs());
      } 
      
      if (activeTab === 'casestudies') {
        setCaseStudies(await adminService.getCaseStudies());
      }

      if (activeTab === 'resultarchives') {
        setResultArchives(await adminService.getResultArchives());
      } 
      
      if (activeTab === 'seo') {
        setSeoConfigs(await adminService.getSeo());
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // CRM status/notes updates
  const updateLeadStatus = async (id: number, status: string) => {
    try {
      await leadService.updateLeadStatusAdmin(id, status);
      showToastMessage(`Status updated to ${status}`);
      loadAllData();
      if (selectedLead && selectedLead.id === id) {
        setSelectedLead({ ...selectedLead, status });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateLeadCrmField = async (id: number, updates: Record<string, unknown>, msg = 'Lead CRM updated'): Promise<boolean> => {
    try {
      const res = await leadService.updateLeadCrmAdmin(id, updates);
      const updated = res.data || res;
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      if (selectedLead && selectedLead.id === id) {
        setSelectedLead(updated);
        if (updated.follow_up_date !== undefined) setLeadFollowUpDate(updated.follow_up_date || '');
        if (updated.assigned_to !== undefined) setLeadAssignedTo(updated.assigned_to || '');
        if (updated.source) setLeadSource(updated.source);
        if (updated.temperature) setLeadTemperature(updated.temperature);
      }
      showToastMessage(msg);
      loadAllData();
      return true;
    } catch (err) {
      console.error(err);
      alert('Could not save the change. Please try again.');
      return false;
    }
  };

  // Move an appointment from the calendar, then follow it to its new day
  const moveAppointment = async (id: number, date: string, time: string) => {
    const saved = await updateLeadCrmField(
      id,
      { status: 'Appointment Given', appointment_date: date, appointment_time: time },
      `Appointment given: ${formatSlot(date, time)}`
    );
    if (saved) {
      const [year, month] = date.split('-').map(Number);
      setCalYear(year);
      setCalMonth(month - 1);
      setSelectedCalDate(date);
    }
    return saved;
  };

  const selectLeadForCrm = (lead: any) => {
    setSelectedLead(lead);
    setLeadNotes(lead.notes || '');
    setLeadFollowUpDate(lead.follow_up_date || '');
    setLeadAssignedTo(lead.assigned_to || '');
    setLeadSource(lead.source || 'Website');
    setLeadTemperature(lead.temperature || 'Warm');
    // Start from the slot already given, or else the one the patient asked for
    setShowSlotForm(lead.status === 'Appointment Given');
    setSlotDate(lead.appointment_date || lead.preferred_date || '');
    setSlotTime([lead.appointment_time, lead.preferred_time].find((t) => TIME_SLOTS.includes(t)) || '');
  };

  const saveAppointmentSlot = () => {
    if (!slotDate || !slotTime) {
      alert('Please choose the appointment date and time.');
      return;
    }
    void updateLeadCrmField(
      selectedLead.id,
      { status: 'Appointment Given', appointment_date: slotDate, appointment_time: slotTime },
      `Appointment given: ${formatSlot(slotDate, slotTime)}`
    );
  };

  const getWhatsAppHref = (phone: string) => {
    const digits = (phone || '').replace(/\D/g, '');
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${normalized}`;
  };

  const getTempBadgeStyle = (temp?: string) => {
    if (temp === 'Hot') return { backgroundColor: '#fee2e2', color: '#b91c1c' };
    if (temp === 'Cold') return { backgroundColor: '#dbeafe', color: '#1d4ed8' };
    return { backgroundColor: '#fef3c7', color: '#b45309' };
  };

  const getStatusBadgeStyle = (status?: string) => {
    if (status === 'Pending') return { backgroundColor: '#fef3c7', color: '#b45309' };
    if (status === 'Contacted') return { backgroundColor: '#dbeafe', color: '#1d4ed8' };
    if (status === 'Follow-up') return { backgroundColor: '#ede9fe', color: '#6d28d9' };
    if (status === 'Appointment Given') return { backgroundColor: '#dcfce7', color: '#15803d' };
    if (status === 'Not Interested') return { backgroundColor: '#fee2e2', color: '#b91c1c' };
    return { backgroundColor: '#f3f4f6', color: '#374151' };
  };

  const deleteLead = async (id: number) => {
    if (!confirm('Are you sure you want to delete this enquiry?')) return;
    try {
      await leadService.deleteLeadAdmin(id);
      showToastMessage('Lead removed from CRM');
      setSelectedLead(null);
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Doctors CRUD
  const saveDoctor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (currentDoc) {
      formData.append('_method', 'PUT');
    }
    try {
      await adminService.submitDoctor(currentDoc ? String(currentDoc.id) : null, formData);
      showToastMessage(currentDoc ? 'Doctor updated!' : 'Doctor added!');
      setShowDocModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteDoctor = async (id: number) => {
    if (!confirm('Are you sure you want to delete this doctor?')) return;
    try {
      await adminService.deleteDoctor(id);
      showToastMessage('Doctor deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Testimonials CRUD
  const saveTestimonial = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: fd.get('name'),
      rating: fd.get('rating'),
      text: fd.get('text'),
      treatment: fd.get('treatment'),
      active: fd.get('active') ? 1 : 0
    };

    try {
      await adminService.submitTestimonial(currentTestimonial ? String(currentTestimonial.id) : null, payload);
      showToastMessage(currentTestimonial ? 'Testimonial updated!' : 'Testimonial added!');
      setShowTestimonialModal(false);
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTestimonial = async (id: number) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    try {
      await adminService.deleteTestimonial(id);
      showToastMessage('Testimonial deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Treatments CRUD
  const saveTreatment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Multipart so the optional treatment image can be uploaded
    const formData = new FormData(e.currentTarget);
    formData.set('active', formData.get('active') ? '1' : '0');
    if (currentTreatment) {
      formData.append('_method', 'PUT');
    }

    try {
      await adminService.submitService(currentTreatment ? String(currentTreatment.id) : null, formData);
      showToastMessage(currentTreatment ? 'Treatment updated!' : 'Treatment added!');
      setShowTreatmentModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteTreatment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this treatment?')) return;
    try {
      await adminService.deleteService(id);
      showToastMessage('Treatment deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Care Categories (Home Page: Structured Clinical & Aesthetic Care) CRUD
  const openCareCategoryForm = (cat: any | null) => {
    resetAllForms();
    setCurrentCareCategory(cat);
    const items = Array.isArray(cat?.services) && cat.services.length > 0
      ? cat.services.map((s: any) => ({
          title: s.title || '',
          desc: s.desc || '',
          serviceId: s.serviceId || ''
        }))
      : [{ title: '', desc: '', serviceId: '' }];
    setCareItemsDraft(items);
    setShowCareCategoryModal(true);
  };

  const saveCareCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('active', formData.get('active') ? '1' : '0');
    formData.set('services', JSON.stringify(careItemsDraft));
    if (currentCareCategory) {
      formData.append('_method', 'PUT');
    }

    try {
      await adminService.submitCareCategory(currentCareCategory ? String(currentCareCategory.id) : null, formData);
      showToastMessage(currentCareCategory ? 'Care category updated!' : 'Care category added!');
      setShowCareCategoryModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteCareCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this care category?')) return;
    try {
      await adminService.deleteCareCategory(id);
      showToastMessage('Care category deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Gallery CRUD
  const saveGallery = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (currentGallery) {
      formData.append('_method', 'PUT');
    }
    try {
      await adminService.submitGalleryItem(currentGallery ? String(currentGallery.id) : null, formData);
      showToastMessage(currentGallery ? 'Gallery item updated!' : 'Gallery item added!');
      setShowGalleryModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteGallery = async (id: string) => {
    if (!confirm('Are you sure you want to delete this gallery item?')) return;
    try {
      await adminService.deleteGalleryItem(id);
      showToastMessage('Gallery item deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Follow Our Journey (Home Page Instagram Cards) CRUD
  const saveJourneyPost = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('active', formData.get('active') ? '1' : '0');
    if (currentJourneyPost) {
      formData.append('_method', 'PUT');
    }
    try {
      await adminService.submitJourneyPost(currentJourneyPost ? String(currentJourneyPost.id) : null, formData);
      showToastMessage(currentJourneyPost ? 'Instagram card updated!' : 'Instagram card added!');
      setShowJourneyModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteJourneyPost = async (id: number) => {
    if (!confirm('Are you sure you want to delete this Instagram card?')) return;
    try {
      await adminService.deleteJourneyPost(id);
      showToastMessage('Instagram card deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Blogs CRUD
  const saveBlog = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (currentBlog) {
      formData.append('_method', 'PUT');
    }
    try {
      await adminService.submitBlog(currentBlog ? String(currentBlog.id) : null, formData);
      showToastMessage(currentBlog ? 'Blog article updated!' : 'Blog article published!');
      setShowBlogModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    try {
      await adminService.deleteBlog(id);
      showToastMessage('Blog post deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Case Studies CRUD
  const saveCaseStudy = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (currentCaseStudy) {
      formData.append('_method', 'PUT');
    }
    try {
      await adminService.submitCaseStudy(currentCaseStudy ? String(currentCaseStudy.id) : null, formData);
      showToastMessage(currentCaseStudy ? 'Case Study updated!' : 'Case Study created!');
      setShowCaseStudyModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteCaseStudy = async (id: string) => {
    if (!confirm('Are you sure you want to delete this case study?')) return;
    try {
      await adminService.deleteCaseStudy(id);
      showToastMessage('Case study deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Result Archives CRUD (Before & After Galleries)
  const openResultArchiveForm = (archive: any | null) => {
    resetAllForms();
    setCurrentResultArchive(archive);
    const items = Array.isArray(archive?.images)
      ? archive.images.map((img: any) => ({
          path: typeof img === 'string' ? img : (img.path || img.url || ''),
          url: typeof img === 'string' ? img : (img.url || img.path || ''),
          alt: typeof img === 'string' ? '' : (img.alt || ''),
          caption: typeof img === 'string' ? '' : (img.caption || '')
        }))
      : [];
    setArchiveImagesDraft(items);
    setShowResultArchiveModal(true);
  };

  const saveResultArchive = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('active', formData.get('active') ? '1' : '0');
    formData.set('images', JSON.stringify(archiveImagesDraft.map(({ path, alt, caption }) => ({ path, alt, caption }))));
    if (currentResultArchive) {
      formData.append('_method', 'PUT');
    }

    try {
      await adminService.submitResultArchive(currentResultArchive ? String(currentResultArchive.id) : null, formData);
      showToastMessage(currentResultArchive ? 'Result archive updated!' : 'Result archive created!');
      setShowResultArchiveModal(false);
      loadAllData();
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const deleteResultArchive = async (id: string) => {
    if (!confirm('Are you sure you want to delete this result archive gallery?')) return;
    try {
      await adminService.deleteResultArchive(id);
      showToastMessage('Result archive deleted');
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // SEO CRUD
  const saveSeo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: fd.get('title'),
      meta_description: fd.get('meta_description'),
      keywords: fd.get('keywords')
    };
    try {
      await adminService.updateSeo(currentSeo.id, payload);
      showToastMessage('SEO settings saved successfully');
      setShowSeoModal(false);
      loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Appointment/CRM Lead CRUD
  const saveAppointment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    // The CRM and dashboard forms show different fields; keep the saved value of any field not on the form
    const fieldOrSaved = (name: string) => (fd.has(name) ? fd.get(name) : currentAppointment?.[name] ?? null);
    // The dashboard form has a single date and time, which is the slot given when that status is chosen
    const given = fd.get('status') === 'Appointment Given';
    const appointmentDate = fd.has('appointment_date') ? fd.get('appointment_date') : given ? fd.get('preferred_date') : null;
    const appointmentTime = fd.has('appointment_time') ? fd.get('appointment_time') : given ? fd.get('preferred_time') : null;
    if ((given || appointmentDate || appointmentTime) && !(appointmentDate && TIME_SLOTS.includes(String(appointmentTime)))) {
      alert('Please choose the appointment date and time.');
      return;
    }
    const payload = {
      patient_name: fd.get('patient_name'),
      patient_phone: fd.get('patient_phone'),
      patient_email: fd.get('patient_email'),
      branch: fd.get('branch'),
      type: fd.get('type') || 'Appointment',
      source: fd.get('source') || 'Website',
      temperature: fd.get('temperature') || 'Warm',
      follow_up_date: fd.get('follow_up_date') || null,
      assigned_to: fd.get('assigned_to') || null,
      service_requested: fd.get('service_requested'),
      doctor_requested: fieldOrSaved('doctor_requested'),
      preferred_date: fieldOrSaved('preferred_date'),
      preferred_time: fieldOrSaved('preferred_time'),
      appointment_date: appointmentDate || null,
      appointment_time: appointmentTime || null,
      concern_type: fieldOrSaved('concern_type'),
      medical_history: fd.get('medical_history'),
      notes: fd.get('notes'),
      status: fd.get('status') || 'Pending'
    };

    try {
      let data;
      if (currentAppointment) {
        data = (await api.put(`/admin/leads/${currentAppointment.id}`, payload)).data;
      } else {
        data = (await api.post('/admin/leads', payload)).data;
      }
      showToastMessage(currentAppointment ? 'Appointment updated!' : 'Appointment scheduled!');
      setShowAppointmentModal(false);
      loadAllData();
      if (selectedLead && selectedLead.id === currentAppointment?.id) {
        selectLeadForCrm(data.data || data.lead);
      }
    } catch (err: any) {
      console.error(err);
      alert(JSON.stringify(err.response?.data?.errors || err.response?.data?.message || err.message));
    }
  };

  const isSuperAdmin = Boolean(user?.roles.includes('super-admin'));

  const hasPermission = (perm: string) => {
    if (!user) return false;
    if (user.roles.includes('super-admin')) return true;
    return user.permissions.includes(perm);
  };

  const formatBranchName = (b: string) => {
    if (b === 'trivandrum') return 'Pattom, Trivandrum';
    if (b === 'bangalore') return 'Whitefield, Bangalore';
    return 'All Branches (Super Admin)';
  };

  const todayIso = new Date().toISOString().split('T')[0];
  const isFollowUpDue = (l: any) =>
    Boolean(l.follow_up_date && l.follow_up_date <= todayIso && !['Not Interested', 'Closed'].includes(l.status));

  // Leads Sub-filtering & Search
  const filteredLeads = leads.filter(l => {
    const matchesTab = (() => {
      if (subCrmTab === 'all') return true;
      if (subCrmTab === 'whatsapp') return l.source === 'WhatsApp' || l.type === 'WhatsApp Enquiry';
      if (subCrmTab === 'calls') return l.source === 'Phone Call' || l.type === 'Phone Call';
      if (subCrmTab === 'appointments') return l.type === 'Appointment';
      if (subCrmTab === 'screenings') return l.type === 'Online Consultation';
      if (subCrmTab === 'contacts') return l.type === 'Contact' && l.concern_type !== 'Careers / Job Application';
      if (subCrmTab === 'careers') return l.type === 'Contact' && l.concern_type === 'Careers / Job Application';
      return true;
    })();
    if (!matchesTab) return false;
    if (crmTempFilter !== 'All' && (l.temperature || 'Warm') !== crmTempFilter) return false;
    if (crmStatusFilter !== 'All' && l.status !== crmStatusFilter) return false;
    if (crmFollowUpOnly && !isFollowUpDue(l)) return false;
    if (crmSearch.trim()) {
      const q = crmSearch.trim().toLowerCase();
      const hay = `${l.patient_name || ''} ${l.patient_phone || ''} ${l.service_requested || ''} ${l.notes || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const crmSummary = {
    total: leads.length,
    hot: leads.filter(l => l.temperature === 'Hot').length,
    warm: leads.filter(l => (l.temperature || 'Warm') === 'Warm').length,
    cold: leads.filter(l => l.temperature === 'Cold').length,
    appointmentGiven: leads.filter(l => l.status === 'Appointment Given').length,
    followUpDue: leads.filter(isFollowUpDue).length,
    whatsapp: leads.filter(l => l.source === 'WhatsApp' || l.type === 'WhatsApp Enquiry').length,
    calls: leads.filter(l => l.source === 'Phone Call' || l.type === 'Phone Call').length
  };

  const defaultBranchLabel = user?.branch === 'bangalore' ? 'Whitefield, Bangalore' : 'Pattom, Trivandrum';

  // Calculate Monthly Statistics for Charts
  const getDonutChartData = () => {
    const whatsapp = leads.filter(l => l.source === 'WhatsApp' || l.type === 'WhatsApp Enquiry').length;
    const calls = leads.filter(l => l.source === 'Phone Call' || l.type === 'Phone Call').length;
    const apps = leads.filter(l => l.type === 'Appointment' && l.source !== 'WhatsApp' && l.source !== 'Phone Call').length;
    const consults = leads.filter(l => l.type === 'Online Consultation' && l.source !== 'WhatsApp' && l.source !== 'Phone Call').length;
    const contacts = leads.filter(l => l.type === 'Contact' && l.concern_type !== 'Careers / Job Application' && l.source !== 'WhatsApp' && l.source !== 'Phone Call').length;
    const careers = leads.filter(l => l.concern_type === 'Careers / Job Application').length;
    const total = whatsapp + calls + apps + consults + contacts + careers || 1;

    return {
      whatsapp, calls, apps, consults, contacts, careers,
      whatsappPct: (whatsapp / total) * 100,
      callsPct: (calls / total) * 100,
      appsPct: (apps / total) * 100,
      consultsPct: (consults / total) * 100,
      contactsPct: (contacts / total) * 100,
      careersPct: (careers / total) * 100,
    };
  };

  const getMonthlyTrendData = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trend = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mLabel = monthNames[d.getMonth()];
      const mVal = d.getMonth();
      const yVal = d.getFullYear();

      const count = leads.filter(l => {
        if (!l.created_at) return false;
        const dateObj = new Date(l.created_at);
        return dateObj.getMonth() === mVal && dateObj.getFullYear() === yVal;
      }).length;

      trend.push({ label: mLabel, count });
    }
    return trend;
  };

  // --- CALENDAR RENDER HELPERS ---
  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(prev => prev - 1);
    } else {
      setCalMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(prev => prev + 1);
    } else {
      setCalMonth(prev => prev + 1);
    }
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 = Sun
  };

  const renderCalendarCells = () => {
    const totalDays = getDaysInMonth(calYear, calMonth);
    const firstDay = getFirstDayOfMonth(calYear, calMonth);
    const cells = [];

    // Empty cells for padding
    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-${i}`} style={{ height: '70px', border: '1px solid var(--silk-200)', backgroundColor: 'var(--silk-100)' }} />);
    }

    // Days cells
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayAppointments = leads.filter(l => calendarDate(l) === dateStr);
      const hasAppts = dayAppointments.length > 0;

      cells.push(
        <div 
          key={`day-${day}`}
          onClick={() => dayAppointments.length && setSelectedCalDate(dateStr)}
          style={{
            height: '75px',
            border: '1px solid var(--silk-200)',
            padding: '6px',
            cursor: hasAppts ? 'pointer' : 'default',
            backgroundColor: hasAppts ? 'rgba(92, 26, 68, 0.04)' : 'white',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transition: 'background-color 0.2s',
            position: 'relative'
          }}
          className={hasAppts ? 'hover-calendar-card' : ''}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: hasAppts ? 'bold' : 'normal', color: hasAppts ? 'var(--plum-900)' : 'var(--charcoal)' }}>{day}</span>
          {hasAppts && (
            <div style={{
              backgroundColor: 'var(--plum-800)',
              color: 'white',
              fontSize: '0.65rem',
              padding: '2px 6px',
              borderRadius: '10px',
              fontWeight: 'bold',
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginTop: 'auto'
            }}
            title={dayAppointments.map(a => a.patient_name).join(', ')}
            >
              👤 {dayAppointments.length === 1 
                ? dayAppointments[0].patient_name 
                : `${dayAppointments[0].patient_name} +${dayAppointments.length - 1}`}
            </div>
          )}
        </div>
      );
    }

    return cells;
  };

  const donut = getDonutChartData();
  const monthlyTrend = getMonthlyTrendData();

  // Helper reset functions to close all active forms when changing tabs
  const resetAllForms = () => {
    setShowDocModal(false);
    setCurrentDoc(null);
    setShowTestimonialModal(false);
    setCurrentTestimonial(null);
    setShowTreatmentModal(false);
    setCurrentTreatment(null);
    setShowCareCategoryModal(false);
    setCurrentCareCategory(null);
    setShowGalleryModal(false);
    setCurrentGallery(null);
    setShowJourneyModal(false);
    setCurrentJourneyPost(null);
    setShowBlogModal(false);
    setCurrentBlog(null);
    setShowCaseStudyModal(false);
    setCurrentCaseStudy(null);
    setShowResultArchiveModal(false);
    setCurrentResultArchive(null);
    setShowSeoModal(false);
    setCurrentSeo(null);
    setShowAppointmentModal(false);
    setCurrentAppointment(null);
    setSelectedLead(null);
  };

  // --- RENDER LOGIN FORM ---
  if (!token || !user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 20px',
          background: 'linear-gradient(135deg, #3A4C35 0%, #536B4C 55%, #465B40 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '440px',
            backgroundColor: '#FFFFFF',
            padding: 'clamp(28px, 5vw, 44px)',
            borderRadius: '20px',
            border: '1px solid #E6DFD3',
            boxShadow: '0 24px 60px rgba(15, 25, 14, 0.32)',
            position: 'relative',
            zIndex: 1
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '26px' }}>
            <a href="/" aria-label="YCDC Home" style={{ display: 'inline-block', marginBottom: '12px' }}>
              <img
                src="/ycdc-logo.png"
                alt="YCDC — Yogiraj Centre for Dermatology & Cosmetology"
                style={{ height: '62px', width: 'auto', objectFit: 'contain', display: 'block', margin: '0 auto' }}
              />
            </a>
            <p style={{ fontSize: '0.86rem', color: '#5E6E60', margin: 0, lineHeight: 1.5 }}>
              Sign in to access CRM leads &amp; clinical dashboards
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label
                htmlFor="admin-login-email"
                style={{
                  fontSize: '0.74rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#43583E',
                  display: 'block',
                  marginBottom: '6px',
                  fontWeight: 700
                }}
              >
                Email Address
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#FAF7F2',
                  borderRadius: '10px',
                  border: '1px solid #DCD5C9',
                  overflow: 'hidden'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', padding: '0 10px 0 14px', color: '#536B4C', flexShrink: 0 }}>
                  <Mail size={16} />
                </span>
                <input
                  id="admin-login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ycdc.com"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 4px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#1F2720',
                    outline: 'none',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                style={{
                  fontSize: '0.74rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#43583E',
                  display: 'block',
                  marginBottom: '6px',
                  fontWeight: 700
                }}
              >
                Password
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#FAF7F2',
                  borderRadius: '10px',
                  border: '1px solid #DCD5C9',
                  overflow: 'hidden'
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', padding: '0 10px 0 14px', color: '#536B4C', flexShrink: 0 }}>
                  <Lock size={16} />
                </span>
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 4px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#1F2720',
                    outline: 'none',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', background: 'none', border: 'none', color: '#536B4C', cursor: 'pointer', flexShrink: 0 }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: '10px',
                  color: '#B91C1C',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              style={{
                width: '100%',
                padding: '13px 18px',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: loginLoading ? '#6F8469' : '#536B4C',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.9rem',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                cursor: loginLoading ? 'wait' : 'pointer',
                marginTop: '6px',
                boxShadow: '0 8px 20px rgba(83, 107, 76, 0.28)',
                transition: 'background-color 0.2s ease'
              }}
            >
              {loginLoading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '22px', paddingTop: '16px', borderTop: '1px solid #EFEAE2' }}>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              style={{
                fontSize: '0.82rem',
                color: '#5E6E60',
                textDecoration: 'none',
                fontWeight: 600
              }}
            >
              &larr; Back to YCDC Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER MAIN ADMIN DASHBOARD ---
  return (
    <div style={{ backgroundColor: '#F7F4EE', height: '100vh', width: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      
      {/* Toast Alert */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'var(--plum-800)',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '4px',
          boxShadow: 'var(--shadow-md)',
          zIndex: 9999,
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={16} style={{ color: 'var(--gold-300)' }} /> {toast}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', minHeight: 0 }}>
        
        {/* Full-width Top Header Bar */}
        <div style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #3A4C35 0%, #536B4C 100%)', borderBottom: '1px solid rgba(255,255,255,0.12)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px', color: 'white', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <a href="/" aria-label="YCDC Home" style={{ display: 'inline-flex', alignItems: 'center', backgroundColor: '#FFFFFF', padding: '4px 10px', borderRadius: '8px' }}>
              <img src="/ycdc-logo.png" alt="YCDC" style={{ height: '30px', width: 'auto', objectFit: 'contain', display: 'block' }} />
            </a>
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h5 style={{ margin: 0, color: 'white', fontWeight: 'bold', fontSize: '0.96rem' }}>{user.name}</h5>
                <span className="badge badge-plum" style={{ fontSize: '0.62rem', padding: '2px 8px', backgroundColor: 'rgba(255,255,255,0.15)', color: '#F5E7B8', border: '1px solid rgba(245,231,184,0.35)' }}>
                  {user.roles[0].toUpperCase()}
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: 'rgba(255,255,255,0.75)' }}>
                Assigned Access Scope: <strong style={{ color: 'white' }}>{formatBranchName(user.branch)}</strong>
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => { void silentReload.current().then(() => showToastMessage('Data refreshed')); }}
              className="btn btn-outline-white"
              style={{ padding: '7px 14px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              Refresh <RefreshCw size={14} />
            </button>
            <button 
              onClick={handleLogout}
              className="btn btn-outline-white" 
              style={{ padding: '7px 14px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              Sign Out <LogOut size={14} />
            </button>
          </div>
        </div>

        {/* Full-screen Body: Docked Sidebar & Main Workspace */}
        <div style={{ display: 'flex', flex: 1, minHeight: 0, width: '100%', alignItems: 'stretch', overflow: 'hidden' }}>
          
          {/* Docked Left Sidebar */}
          <div style={{ width: '248px', flexShrink: 0, backgroundColor: '#FFFFFF', borderRight: '1px solid var(--silk-200)', padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: '4px', height: '100%', overflowY: 'auto' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--muted-charcoal)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '10px 12px 4px' }}>Overview</span>
            
            <button 
              onClick={() => { resetAllForms(); setActiveTab('dashboard'); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                backgroundColor: activeTab === 'dashboard' ? 'var(--plum-100)' : 'transparent',
                color: activeTab === 'dashboard' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
              }}
            >
              <LayoutDashboard size={18} /> Overview Dashboard
            </button>

            <button 
              onClick={() => { resetAllForms(); setActiveTab('crm'); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                backgroundColor: activeTab === 'crm' ? 'var(--plum-100)' : 'transparent',
                color: activeTab === 'crm' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
              }}
            >
              <FileText size={18} /> Scoped Leads CRM
            </button>

            {/* Website content is managed by super admins only; the API enforces the same rule */}
            {isSuperAdmin && (
              <>
                <span style={{ fontSize: '0.7rem', color: 'var(--muted-charcoal)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '16px 12px 4px' }}>Clinical Resources</span>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('doctors'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'doctors' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'doctors' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Users size={18} /> Doctors
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('testimonials'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'testimonials' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'testimonials' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <MessageSquare size={18} /> Testimonials
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('treatments'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'treatments' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'treatments' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Activity size={18} /> Treatments (Services)
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('carecategories'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'carecategories' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'carecategories' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Layers size={18} /> Care Categories
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('gallery'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'gallery' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'gallery' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Image size={18} /> Media Gallery
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('journey'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'journey' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'journey' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Image size={18} /> Follow Our Journey
                </button>

                <span style={{ fontSize: '0.7rem', color: 'var(--muted-charcoal)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '16px 12px 4px' }}>Editorial & Growth</span>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('blogs'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'blogs' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'blogs' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <FileSpreadsheet size={18} /> Blogs Manager
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('casestudies'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'casestudies' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'casestudies' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Layers size={18} /> Before & After
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('resultarchives'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'resultarchives' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'resultarchives' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Image size={18} /> Result Archives
                </button>

                <button 
                  onClick={() => { resetAllForms(); setActiveTab('seo'); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                    textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                    backgroundColor: activeTab === 'seo' ? 'var(--plum-100)' : 'transparent',
                    color: activeTab === 'seo' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                  }}
                >
                  <Compass size={18} /> SEO Configs
                </button>
              </>
            )}

            {isSuperAdmin && (
              <button
                onClick={() => { resetAllForms(); setActiveTab('staff'); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                  textAlign: 'left', fontWeight: '500', fontSize: '0.9rem',
                  backgroundColor: activeTab === 'staff' ? 'var(--plum-100)' : 'transparent',
                  color: activeTab === 'staff' ? 'var(--plum-900)' : 'var(--muted-charcoal)'
                }}
              >
                <ShieldCheck size={18} /> Staff Accounts
              </button>
            )}
          </div>

          {/* Main Content Workspace Panel (Scrollable Right) */}
          <div style={{ flex: 1, minWidth: 0, backgroundColor: '#FFFFFF', padding: '24px 32px', height: '100%', overflowY: 'auto' }}>
            
            {loading ? (
              <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--muted-charcoal)' }}>
                <div style={{ border: '3px solid var(--silk-200)', borderTop: '3px solid var(--plum-800)', borderRadius: '50%', width: '40px', height: '40px', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
                <p>Loading clinical dashboard data...</p>
              </div>
            ) : (
              <>
                {/* --- 0. OVERVIEW DASHBOARD WORKSPACE --- */}
                {activeTab === 'dashboard' && (
                  <div>
                    {showAppointmentModal ? (
                      // Inline Appointment creation form inside Overview Dashboard
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            Schedule New Appointment
                          </h4>
                          <button onClick={() => setShowAppointmentModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div>
                            <label className="form-label">Patient / Contact Name</label>
                            <input type="text" name="patient_name" required className="form-input" />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Phone Number</label>
                              <input type="text" name="patient_phone" required className="form-input" />
                            </div>
                            <div>
                              <label className="form-label">Email Address</label>
                              <input type="email" name="patient_email" className="form-input" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Clinic Branch</label>
                              <select name="branch" defaultValue={defaultBranchLabel} className="form-select">
                                <option value="Pattom, Trivandrum">Pattom, Trivandrum</option>
                                <option value="Whitefield, Bangalore">Whitefield, Bangalore</option>
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Enquiry Type</label>
                              <select name="type" defaultValue="Appointment" className="form-select">
                                <option value="Appointment">Appointment Slot</option>
                                <option value="WhatsApp Enquiry">WhatsApp Enquiry</option>
                                <option value="Phone Call">Phone Call</option>
                                <option value="Online Consultation">Virtual Screening</option>
                                <option value="Contact">General Contact Message</option>
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                            <div>
                              <label className="form-label">Lead Source</label>
                              <select name="source" defaultValue="Phone Call" className="form-select">
                                {['Website', 'WhatsApp', 'Phone Call', 'Walk-in', 'Instagram', 'Referral', 'Other'].map((src) => (
                                  <option key={src} value={src}>{src}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Temperature</label>
                              <select name="temperature" defaultValue="Warm" className="form-select">
                                <option value="Hot">Hot</option>
                                <option value="Warm">Warm</option>
                                <option value="Cold">Cold</option>
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Next Follow-up Date</label>
                              <input type="date" name="follow_up_date" className="form-input" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Service Requested</label>
                              <input type="text" name="service_requested" className="form-input" placeholder="e.g. PRP Hair Growth Therapy" />
                            </div>
                            <div>
                              <label className="form-label">Doctor Requested</label>
                              <input type="text" name="doctor_requested" className="form-input" placeholder="e.g. Dr. Vennela Reddy" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Preferred Date</label>
                              <input type="date" name="preferred_date" className="form-input" />
                            </div>
                            <div>
                              <label className="form-label">Preferred Time Slot</label>
                              <select name="preferred_time" defaultValue="Flexible" className="form-select">
                                <option value="Flexible">Flexible (Unassigned)</option>
                                <option value="08:00 AM">08:00 AM</option>
                                <option value="08:30 AM">08:30 AM</option>
                                <option value="09:00 AM">09:00 AM</option>
                                <option value="09:30 AM">09:30 AM</option>
                                <option value="10:00 AM">10:00 AM</option>
                                <option value="10:30 AM">10:30 AM</option>
                                <option value="11:00 AM">11:00 AM</option>
                                <option value="11:30 AM">11:30 AM</option>
                                <option value="12:00 PM">12:00 PM</option>
                                <option value="12:30 PM">12:30 PM</option>
                                <option value="01:00 PM">01:00 PM</option>
                                <option value="01:30 PM">01:30 PM</option>
                                <option value="02:00 PM">02:00 PM</option>
                                <option value="02:30 PM">02:30 PM</option>
                                <option value="03:00 PM">03:00 PM</option>
                                <option value="03:30 PM">03:30 PM</option>
                                <option value="04:00 PM">04:00 PM</option>
                                <option value="04:30 PM">04:30 PM</option>
                                <option value="05:00 PM">05:00 PM</option>
                                <option value="05:30 PM">05:30 PM</option>
                                <option value="06:00 PM">06:00 PM</option>
                                <option value="06:30 PM">06:30 PM</option>
                                <option value="07:00 PM">07:00 PM</option>
                                <option value="07:30 PM">07:30 PM</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Main Concern / Medical History</label>
                            <textarea name="medical_history" className="form-textarea" rows={3} placeholder="Type symptoms or initial diagnosis remarks..." />
                          </div>
                          <div>
                            <label className="form-label">Internal Follow-up Notes</label>
                            <textarea name="notes" className="form-textarea" rows={2} placeholder="Add clinical follow-up remarks..." />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Workflow Status</label>
                              <select name="status" defaultValue="Pending" className="form-select">
                                {LEAD_STATUSES.map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Assigned To</label>
                              <input type="text" name="assigned_to" defaultValue={user?.name || ''} className="form-input" placeholder="Staff name" />
                            </div>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Schedule Appointment
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Dashboard Telemetry Summary View
                      <div>
                        <div style={{ marginBottom: '24px' }}>
                          <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Overview Dashboard</h3>
                          <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>
                            Live telemetry stats and schedulers for <strong style={{ color: 'var(--plum-800)' }}>{formatBranchName(user.branch)}</strong>
                          </p>
                        </div>

                        {/* Lead CRM Pipeline KPI Cards Grid */}
                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--plum-900)', margin: '0 0 12px' }}>Leads</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); setCrmTempFilter('All'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid var(--plum-800)', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: 'var(--muted-charcoal)', textTransform: 'uppercase' }}>Total Leads</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: 'var(--plum-900)' }}>{crmSummary.total}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); setCrmTempFilter('Hot'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #dc2626', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#b91c1c', textTransform: 'uppercase' }}>Hot Leads</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#dc2626' }}>{crmSummary.hot}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); setCrmTempFilter('Warm'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #d97706', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#b45309', textTransform: 'uppercase' }}>Warm Leads</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#d97706' }}>{crmSummary.warm}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); setCrmTempFilter('Cold'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #2563eb', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#1d4ed8', textTransform: 'uppercase' }}>Cold Leads</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#2563eb' }}>{crmSummary.cold}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); setCrmTempFilter('All'); setCrmStatusFilter('Appointment Given'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #16a34a', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#15803d', textTransform: 'uppercase' }}>Appt Given</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#16a34a' }}>{crmSummary.appointmentGiven}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); setCrmTempFilter('All'); setCrmStatusFilter('All'); setCrmFollowUpOnly(true); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #7c3aed', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#6d28d9', textTransform: 'uppercase' }}>Follow-up Due</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#7c3aed' }}>{crmSummary.followUpDue}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('whatsapp'); setCrmTempFilter('All'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #059669', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#047857', textTransform: 'uppercase' }}>WhatsApp</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#059669' }}>{crmSummary.whatsapp}</h4>
                          </div>
                          <div className="glass" onClick={() => { setActiveTab('crm'); setSubCrmTab('calls'); setCrmTempFilter('All'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); }} style={{ padding: '14px 16px', borderRadius: '8px', borderLeft: '4px solid #0284c7', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 'bold', color: '#0369a1', textTransform: 'uppercase' }}>Phone Calls</div>
                            <h4 style={{ fontSize: '1.65rem', margin: '4px 0 0', fontWeight: 'bold', color: '#0284c7' }}>{crmSummary.calls}</h4>
                          </div>
                        </div>

                        {/* Quick Actions Panel */}
                        <div className="glass" style={{ padding: '20px', borderRadius: '8px', marginBottom: '30px', border: '1px solid var(--silk-200)', backgroundColor: 'var(--silk-50)' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--plum-900)', marginBottom: '12px' }}>⚡ Operations Quick Actions</div>
                          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <button onClick={() => { resetAllForms(); setCurrentAppointment(null); setActiveTab('crm'); setShowAppointmentModal(true); }} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <PlusCircle size={14} /> Add Lead (WhatsApp / Call)
                            </button>
                            <button onClick={() => { resetAllForms(); setCurrentAppointment(null); setShowAppointmentModal(true); }} className="btn btn-outline" style={{ padding: '8px 14px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <PlusCircle size={14} /> Add Appointment
                            </button>
                          </div>
                        </div>

                        <AppointmentsReport
                          leads={leads}
                          onManage={(l) => { resetAllForms(); setActiveTab('crm'); setSubCrmTab('all'); selectLeadForCrm(l); }}
                        />

                        {/* Charts Grid */}
                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--plum-900)', margin: '0 0 12px' }}>Lead Reports</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', marginBottom: '40px' }}>
                          <div className="glass" style={{ padding: '24px', borderRadius: '8px', border: '1px solid var(--silk-200)' }}>
                            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--plum-900)', marginBottom: '20px' }}>Enquiry Channel Distribution</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                              <svg width="150" height="150" viewBox="0 0 42 42" style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--silk-200)" strokeWidth="4"></circle>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--plum-800)" strokeWidth="4" strokeDasharray={`${donut.appsPct} ${100 - donut.appsPct}`} strokeDashoffset="0"></circle>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#059669" strokeWidth="4" strokeDasharray={`${donut.whatsappPct} ${100 - donut.whatsappPct}`} strokeDashoffset={-donut.appsPct}></circle>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#0284c7" strokeWidth="4" strokeDasharray={`${donut.callsPct} ${100 - donut.callsPct}`} strokeDashoffset={-(donut.appsPct + donut.whatsappPct)}></circle>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="4" strokeDasharray={`${donut.consultsPct} ${100 - donut.consultsPct}`} strokeDashoffset={-(donut.appsPct + donut.whatsappPct + donut.callsPct)}></circle>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="4" strokeDasharray={`${donut.contactsPct} ${100 - donut.contactsPct}`} strokeDashoffset={-(donut.appsPct + donut.whatsappPct + donut.callsPct + donut.consultsPct)}></circle>
                                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="4" strokeDasharray={`${donut.careersPct} ${100 - donut.careersPct}`} strokeDashoffset={-(donut.appsPct + donut.whatsappPct + donut.callsPct + donut.consultsPct + donut.contactsPct)}></circle>
                              </svg>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', width: '100%' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--plum-800)' }} />
                                  <span style={{ color: 'var(--charcoal)' }}>Website Appts ({donut.apps})</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#059669' }} />
                                  <span style={{ color: 'var(--charcoal)' }}>WhatsApp ({donut.whatsapp})</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#0284c7' }} />
                                  <span style={{ color: 'var(--charcoal)' }}>Phone Calls ({donut.calls})</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                                  <span style={{ color: 'var(--charcoal)' }}>Virtual Consults ({donut.consults})</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                                  <span style={{ color: 'var(--charcoal)' }}>Contact General ({donut.contacts})</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#3b82f6' }} />
                                  <span style={{ color: 'var(--charcoal)' }}>Job Applications ({donut.careers})</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="glass" style={{ padding: '24px', borderRadius: '8px', border: '1px solid var(--silk-200)' }}>
                            <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--plum-900)', marginBottom: '20px' }}>Monthly Leads Reception Trend</div>
                            <div style={{ height: '150px', position: 'relative' }}>
                              <svg width="100%" height="130" viewBox="0 0 300 100" preserveAspectRatio="none">
                                <defs>
                                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="var(--plum-800)" stopOpacity="0.4"/>
                                    <stop offset="100%" stopColor="var(--plum-800)" stopOpacity="0.0"/>
                                  </linearGradient>
                                </defs>
                                <line x1="0" y1="25" x2="300" y2="25" stroke="var(--silk-200)" strokeWidth="0.5" />
                                <line x1="0" y1="50" x2="300" y2="50" stroke="var(--silk-200)" strokeWidth="0.5" />
                                <line x1="0" y1="75" x2="300" y2="75" stroke="var(--silk-200)" strokeWidth="0.5" />
                                <polygon points={`0,100 0,${100 - (monthlyTrend[0]?.count * 10 || 5)} 60,${100 - (monthlyTrend[1]?.count * 10 || 8)} 120,${100 - (monthlyTrend[2]?.count * 10 || 15)} 180,${100 - (monthlyTrend[3]?.count * 10 || 12)} 240,${100 - (monthlyTrend[4]?.count * 10 || 22)} 300,${100 - (monthlyTrend[5]?.count * 10 || 35)} 300,100`} fill="url(#chartGrad)" />
                                <polyline fill="none" stroke="var(--plum-800)" strokeWidth="2.5" points={`0,${100 - (monthlyTrend[0]?.count * 10 || 5)} 60,${100 - (monthlyTrend[1]?.count * 10 || 8)} 120,${100 - (monthlyTrend[2]?.count * 10 || 15)} 180,${100 - (monthlyTrend[3]?.count * 10 || 12)} 240,${100 - (monthlyTrend[4]?.count * 10 || 22)} 300,${100 - (monthlyTrend[5]?.count * 10 || 35)}`} />
                                <circle cx="0" cy={100 - (monthlyTrend[0]?.count * 10 || 5)} r="3.5" fill="var(--plum-900)" stroke="white" strokeWidth="1" />
                                <circle cx="60" cy={100 - (monthlyTrend[1]?.count * 10 || 8)} r="3.5" fill="var(--plum-900)" stroke="white" strokeWidth="1" />
                                <circle cx="120" cy={100 - (monthlyTrend[2]?.count * 10 || 15)} r="3.5" fill="var(--plum-900)" stroke="white" strokeWidth="1" />
                                <circle cx="180" cy={100 - (monthlyTrend[3]?.count * 10 || 12)} r="3.5" fill="var(--plum-900)" stroke="white" strokeWidth="1" />
                                <circle cx="240" cy={100 - (monthlyTrend[4]?.count * 10 || 22)} r="3.5" fill="var(--plum-900)" stroke="white" strokeWidth="1" />
                                <circle cx="300" cy={100 - (monthlyTrend[5]?.count * 10 || 35)} r="3.5" fill="var(--plum-900)" stroke="white" strokeWidth="1" />
                              </svg>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted-charcoal)', marginTop: '8px' }}>
                                {monthlyTrend.map((t, idx) => (
                                  <div key={idx} style={{ textAlign: 'center', width: '50px' }}>
                                    <div>{t.label}</div>
                                    <strong style={{ color: 'var(--plum-900)' }}>{t.count}</strong>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Recent Leads Preview Table */}
                        <div className="glass" style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--silk-200)', marginBottom: '30px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                            <div>
                              <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--plum-900)' }}>Recent Leads &amp; Follow-ups</span>
                              <p style={{ fontSize: '0.78rem', color: 'var(--muted-charcoal)', margin: '2px 0 0' }}>Latest enquiries across Website, WhatsApp &amp; Phone Calls</p>
                            </div>
                            <button onClick={() => { setActiveTab('crm'); setSubCrmTab('all'); }} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                              Open Full CRM
                            </button>
                          </div>
                          {leads.length === 0 ? (
                            <p style={{ color: 'var(--muted-charcoal)', fontSize: '0.88rem', textAlign: 'center', padding: '16px 0' }}>No leads recorded yet.</p>
                          ) : (
                            <div style={{ overflowX: 'auto' }}>
                              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                                <thead>
                                  <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)' }}>
                                    <th style={{ padding: '8px' }}>Patient</th>
                                    <th style={{ padding: '8px' }}>Source</th>
                                    <th style={{ padding: '8px' }}>Temp</th>
                                    <th style={{ padding: '8px' }}>Status</th>
                                    <th style={{ padding: '8px' }}>Follow-up / Remarks</th>
                                    <th style={{ padding: '8px', textAlign: 'right' }}>Action</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {leads.slice(0, 6).map((l) => (
                                    <tr key={l.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                      <td style={{ padding: '10px 8px' }}>
                                        <div style={{ fontWeight: 'bold', color: 'var(--plum-900)' }}>{l.patient_name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--muted-charcoal)' }}>{l.patient_phone}</div>
                                        {(l.service_requested || l.concern_type) && (
                                          <div style={{ fontSize: '0.72rem', color: 'var(--gold-600)' }}>{l.service_requested || l.concern_type}</div>
                                        )}
                                      </td>
                                      <td style={{ padding: '10px 8px' }}>
                                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '30px', backgroundColor: 'var(--silk-200)', color: 'var(--charcoal)', fontWeight: '600' }}>
                                          {l.source || 'Website'}
                                        </span>
                                        {l.created_at && (
                                          <div style={{ fontSize: '0.68rem', color: 'var(--muted-charcoal)', marginTop: '3px' }}>
                                            {new Date(l.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                          </div>
                                        )}
                                      </td>
                                      <td style={{ padding: '10px 8px' }}>
                                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '30px', fontWeight: 'bold', ...getTempBadgeStyle(l.temperature) }}>
                                          {l.temperature || 'Warm'}
                                        </span>
                                      </td>
                                      <td style={{ padding: '10px 8px' }}>
                                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '30px', fontWeight: 'bold', ...getStatusBadgeStyle(l.status) }}>
                                          {l.status}
                                        </span>
                                        {l.appointment_date && (
                                          <div style={{ fontSize: '0.72rem', fontWeight: '600', color: '#15803d', marginTop: '4px', whiteSpace: 'nowrap' }}>{formatSlot(l.appointment_date, l.appointment_time)}</div>
                                        )}
                                      </td>
                                      <td style={{ padding: '10px 8px', maxWidth: '200px' }}>
                                        {l.follow_up_date && <div style={{ fontSize: '0.72rem', fontWeight: '600', color: '#6d28d9' }}>Due: {l.follow_up_date}</div>}
                                        <div style={{ fontSize: '0.76rem', color: 'var(--muted-charcoal)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                          {l.notes || l.service_requested || '—'}
                                        </div>
                                      </td>
                                      <td style={{ padding: '10px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                        <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                                          <a href={`tel:${l.patient_phone}`} className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.72rem', textDecoration: 'none' }} title="Call">Call</a>
                                          <a href={getWhatsAppHref(l.patient_phone)} target="_blank" rel="noopener noreferrer" className="btn btn-accent" style={{ padding: '4px 8px', fontSize: '0.72rem', textDecoration: 'none' }} title="WhatsApp">WA</a>
                                          <button
                                            onClick={() => { resetAllForms(); setActiveTab('crm'); setSubCrmTab('all'); selectLeadForCrm(l); }}
                                            className="btn btn-outline"
                                            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                                          >
                                            Manage
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                        {/* Calendar */}
                        <div className="glass" style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--silk-200)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '1.2rem' }}>📅</span>
                              <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--plum-900)' }}>Clinical Appointment Scheduler</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                              <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--plum-800)' }}><ChevronLeft size={20} /></button>
                              <strong style={{ fontSize: '0.95rem', color: 'var(--plum-900)', width: '120px', textAlign: 'center' }}>
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][calMonth]} {calYear}
                              </strong>
                              <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--plum-800)' }}><ChevronRight size={20} /></button>
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--muted-charcoal)', marginBottom: '8px' }}>
                            <div>Sun</div>
                            <div>Mon</div>
                            <div>Tue</div>
                            <div>Wed</div>
                            <div>Thu</div>
                            <div>Fri</div>
                            <div>Sat</div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
                            {renderCalendarCells()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 1. CRM LEADS WORKSPACE --- */}
                {activeTab === 'crm' && (
                  <div>
                    {showAppointmentModal ? (
                      // Lead / Appointment Create/Edit Form (Inline)
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentAppointment ? 'Edit Lead / Enquiry Details' : 'Add Lead (WhatsApp / Call / Walk-in / Appointment)'}
                          </h4>
                          <button onClick={() => setShowAppointmentModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>

                        <form onSubmit={saveAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Patient / Lead Name</label>
                              <input type="text" name="patient_name" defaultValue={currentAppointment?.patient_name || ''} required className="form-input" />
                            </div>
                            <div>
                              <label className="form-label">Phone / WhatsApp Number</label>
                              <input type="text" name="patient_phone" defaultValue={currentAppointment?.patient_phone || ''} required className="form-input" placeholder="10-digit number" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Email Address (Optional)</label>
                              <input type="email" name="patient_email" defaultValue={currentAppointment?.patient_email || ''} className="form-input" />
                            </div>
                            <div>
                              <label className="form-label">Clinic Branch</label>
                              <select name="branch" defaultValue={currentAppointment?.branch || defaultBranchLabel} className="form-select">
                                <option value="Pattom, Trivandrum">Pattom, Trivandrum</option>
                                <option value="Whitefield, Bangalore">Whitefield, Bangalore</option>
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                            <div>
                              <label className="form-label">Lead Source</label>
                              <select name="source" defaultValue={currentAppointment?.source || 'WhatsApp'} className="form-select">
                                {['Website', 'WhatsApp', 'Phone Call', 'Walk-in', 'Instagram', 'Referral', 'Other'].map((src) => (
                                  <option key={src} value={src}>{src}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Enquiry Type</label>
                              <select name="type" defaultValue={currentAppointment?.type || 'WhatsApp Enquiry'} className="form-select">
                                <option value="WhatsApp Enquiry">WhatsApp Enquiry</option>
                                <option value="Phone Call">Phone Call</option>
                                <option value="Appointment">Appointment Slot</option>
                                <option value="Online Consultation">Virtual Screening</option>
                                <option value="Contact">General Contact</option>
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Temperature</label>
                              <select name="temperature" defaultValue={currentAppointment?.temperature || 'Warm'} className="form-select">
                                <option value="Hot">Hot</option>
                                <option value="Warm">Warm</option>
                                <option value="Cold">Cold</option>
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                            <div>
                              <label className="form-label">Pipeline Status</label>
                              <select name="status" defaultValue={currentAppointment?.status || 'Pending'} className="form-select">
                                {LEAD_STATUSES.map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Next Follow-up Date</label>
                              <input type="date" name="follow_up_date" defaultValue={currentAppointment?.follow_up_date || ''} className="form-input" />
                            </div>
                            <div>
                              <label className="form-label">Assigned To</label>
                              <input type="text" name="assigned_to" defaultValue={currentAppointment?.assigned_to || user?.name || ''} className="form-input" placeholder="Staff name" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Treatment / Interest</label>
                              <input type="text" name="service_requested" defaultValue={currentAppointment?.service_requested || ''} className="form-input" placeholder="e.g. PRP, Acne, Laser" />
                            </div>
                            <div>
                              <label className="form-label">Preferred Date (Optional)</label>
                              <input type="date" name="preferred_date" defaultValue={currentAppointment?.preferred_date || ''} className="form-input" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Appointment Date (needed for &quot;Appointment Given&quot;)</label>
                              <input type="date" name="appointment_date" defaultValue={currentAppointment?.appointment_date || ''} className="form-input" />
                            </div>
                            <div>
                              <label className="form-label">Appointment Time</label>
                              <select name="appointment_time" defaultValue={currentAppointment?.appointment_time || ''} className="form-select">
                                <option value="">Select time</option>
                                {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Concern / Enquiry Summary</label>
                            <textarea name="medical_history" defaultValue={currentAppointment?.medical_history || ''} className="form-textarea" rows={2} placeholder="What the patient asked on WhatsApp, call, or form..." />
                          </div>
                          <div>
                            <label className="form-label">Call Remarks / Follow-up Notes</label>
                            <textarea name="notes" defaultValue={currentAppointment?.notes || ''} className="form-textarea" rows={3} placeholder="Call remarks, callback requested, slot offered, etc..." />
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '6px' }}>
                            Save Lead to CRM
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Leads CRM List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Scoped Lead CRM</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>
                              Website, WhatsApp, Phone Call &amp; Walk-in leads for <strong style={{ color: 'var(--plum-800)' }}>{formatBranchName(user.branch)}</strong>
                            </p>
                          </div>
                          <button 
                            onClick={() => { resetAllForms(); setCurrentAppointment(null); setShowAppointmentModal(true); }} 
                            className="btn btn-primary" 
                            style={{ padding: '10px 16px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            <PlusCircle size={15} /> Add Lead (WhatsApp / Call)
                          </button>
                        </div>

                        {/* CRM Summary KPI Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '10px', marginBottom: '16px' }}>
                          <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'var(--silk-50)', border: '1px solid var(--silk-200)' }}>
                            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', fontWeight: 'bold', color: 'var(--muted-charcoal)' }}>Total</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--plum-900)' }}>{crmSummary.total}</div>
                          </div>
                          <div onClick={() => setCrmTempFilter(crmTempFilter === 'Hot' ? 'All' : 'Hot')} style={{ padding: '10px 12px', borderRadius: '8px', background: '#fef2f2', border: '1px solid #fecaca', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', fontWeight: 'bold', color: '#b91c1c' }}>Hot</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#dc2626' }}>{crmSummary.hot}</div>
                          </div>
                          <div onClick={() => setCrmTempFilter(crmTempFilter === 'Warm' ? 'All' : 'Warm')} style={{ padding: '10px 12px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fde68a', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', fontWeight: 'bold', color: '#b45309' }}>Warm</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#d97706' }}>{crmSummary.warm}</div>
                          </div>
                          <div onClick={() => setCrmTempFilter(crmTempFilter === 'Cold' ? 'All' : 'Cold')} style={{ padding: '10px 12px', borderRadius: '8px', background: '#eff6ff', border: '1px solid #bfdbfe', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', fontWeight: 'bold', color: '#1d4ed8' }}>Cold</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#2563eb' }}>{crmSummary.cold}</div>
                          </div>
                          <div onClick={() => setCrmStatusFilter(crmStatusFilter === 'Appointment Given' ? 'All' : 'Appointment Given')} style={{ padding: '10px 12px', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #bbf7d0', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', fontWeight: 'bold', color: '#15803d' }}>Appt Given</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#16a34a' }}>{crmSummary.appointmentGiven}</div>
                          </div>
                          <div onClick={() => setCrmFollowUpOnly(!crmFollowUpOnly)} style={{ padding: '10px 12px', borderRadius: '8px', background: '#f5f3ff', border: crmFollowUpOnly ? '2px solid #7c3aed' : '1px solid #ddd6fe', cursor: 'pointer' }}>
                            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', fontWeight: 'bold', color: '#6d28d9' }}>Follow-up Due</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#7c3aed' }}>{crmSummary.followUpDue}</div>
                          </div>
                        </div>

                        {/* Sub-tabs */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', borderBottom: '1px solid var(--silk-200)', paddingBottom: '12px', marginBottom: '14px' }}>
                          {[
                            { id: 'all', label: 'All Leads', count: leads.length },
                            { id: 'whatsapp', label: 'WhatsApp', count: leads.filter(l => l.source === 'WhatsApp' || l.type === 'WhatsApp Enquiry').length },
                            { id: 'calls', label: 'Phone Calls', count: leads.filter(l => l.source === 'Phone Call' || l.type === 'Phone Call').length },
                            { id: 'appointments', label: 'Appointments', count: leads.filter(l => l.type === 'Appointment').length },
                            { id: 'screenings', label: 'Online Consults', count: leads.filter(l => l.type === 'Online Consultation').length },
                            { id: 'contacts', label: 'General', count: leads.filter(l => l.type === 'Contact' && l.concern_type !== 'Careers / Job Application').length },
                            { id: 'careers', label: 'Careers', count: leads.filter(l => l.type === 'Contact' && l.concern_type === 'Careers / Job Application').length }
                          ].map((subTab) => (
                            <button
                              key={subTab.id}
                              onClick={() => { setSubCrmTab(subTab.id as any); setSelectedLead(null); }}
                              style={{
                                padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', fontSize: '0.78rem',
                                backgroundColor: subCrmTab === subTab.id ? 'var(--plum-800)' : 'var(--silk-200)',
                                color: subCrmTab === subTab.id ? 'white' : 'var(--muted-charcoal)',
                                transition: 'var(--transition-fast)'
                              }}
                            >
                              {subTab.label} ({subTab.count})
                            </button>
                          ))}
                        </div>

                        {/* Search + Temperature + Status Filters */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                          <input
                            type="text"
                            value={crmSearch}
                            onChange={(e) => setCrmSearch(e.target.value)}
                            placeholder="Search name, phone, remarks..."
                            className="form-input"
                            style={{ flex: '1 1 200px', padding: '7px 12px', fontSize: '0.82rem' }}
                          />
                          <select value={crmTempFilter} onChange={(e) => setCrmTempFilter(e.target.value as any)} className="form-select" style={{ width: 'auto', padding: '7px 10px', fontSize: '0.82rem' }}>
                            <option value="All">All Temps</option>
                            <option value="Hot">Hot</option>
                            <option value="Warm">Warm</option>
                            <option value="Cold">Cold</option>
                          </select>
                          <select value={crmStatusFilter} onChange={(e) => setCrmStatusFilter(e.target.value)} className="form-select" style={{ width: 'auto', padding: '7px 10px', fontSize: '0.82rem' }}>
                            <option value="All">All Statuses</option>
                            {LEAD_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                          {(crmTempFilter !== 'All' || crmStatusFilter !== 'All' || crmFollowUpOnly || crmSearch) && (
                            <button onClick={() => { setCrmTempFilter('All'); setCrmStatusFilter('All'); setCrmFollowUpOnly(false); setCrmSearch(''); }} className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.78rem' }}>Clear</button>
                          )}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '28px', alignItems: 'start', minHeight: 0 }}>
                          <div style={{ borderRight: '1px solid var(--silk-200)', paddingRight: '16px', maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }}>
                            {filteredLeads.length === 0 ? (
                              <p style={{ textAlign: 'center', color: 'var(--muted-charcoal)', padding: '40px 0' }}>No leads match these filters.</p>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {filteredLeads.map((l) => (
                                  <div 
                                    key={l.id}
                                    onClick={() => selectLeadForCrm(l)}
                                    style={{
                                      padding: '14px', borderRadius: '8px', border: selectedLead?.id === l.id ? '2px solid var(--plum-800)' : '1px solid var(--silk-200)', cursor: 'pointer',
                                      backgroundColor: selectedLead?.id === l.id ? 'var(--silk-100)' : 'white',
                                      transition: 'var(--transition-fast)'
                                    }}
                                  >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                                      <h6 style={{ margin: 0, fontWeight: 'bold', color: 'var(--plum-900)', fontSize: '0.92rem' }}>{l.patient_name}</h6>
                                      <span style={{ fontSize: '0.65rem', padding: '2px 7px', borderRadius: '30px', fontWeight: 'bold', ...getTempBadgeStyle(l.temperature) }}>
                                        {l.temperature || 'Warm'}
                                      </span>
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--muted-charcoal)', marginTop: '3px' }}>{l.patient_phone}</div>
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                                      <span style={{ fontSize: '0.65rem', padding: '2px 7px', borderRadius: '30px', fontWeight: '600', backgroundColor: 'var(--silk-200)', color: 'var(--charcoal)' }}>
                                        {l.source || 'Website'}
                                      </span>
                                      <span style={{ fontSize: '0.65rem', padding: '2px 7px', borderRadius: '30px', fontWeight: 'bold', ...getStatusBadgeStyle(l.status) }}>
                                        {l.status}
                                      </span>
                                    </div>
                                    {(l.service_requested || l.concern_type) && (
                                      <p style={{ fontSize: '0.75rem', margin: '6px 0 0', color: 'var(--plum-800)' }}>
                                        {l.service_requested || l.concern_type}
                                      </p>
                                    )}
                                    {l.appointment_date && (
                                      <div style={{ fontSize: '0.7rem', color: '#15803d', fontWeight: '600', marginTop: '4px' }}>
                                        Appointment: {formatSlot(l.appointment_date, l.appointment_time)}
                                      </div>
                                    )}
                                    {l.follow_up_date && (
                                      <div style={{ fontSize: '0.7rem', color: '#6d28d9', fontWeight: '600', marginTop: '4px' }}>
                                        Follow-up: {l.follow_up_date}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div>
                            {selectedLead ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                                  <div>
                                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)', margin: 0 }}>
                                      {selectedLead.patient_name}
                                    </h4>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--muted-charcoal)', marginTop: '2px' }}>
                                      {selectedLead.source || 'Website'} &bull; {selectedLead.type} &bull; {selectedLead.branch}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <a href={`tel:${selectedLead.patient_phone}`} className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.75rem', textDecoration: 'none' }}>Call</a>
                                    <a href={getWhatsAppHref(selectedLead.patient_phone)} target="_blank" rel="noopener noreferrer" className="btn btn-accent" style={{ padding: '6px 10px', fontSize: '0.75rem', textDecoration: 'none' }}>WhatsApp</a>
                                    <button 
                                      onClick={() => { setCurrentAppointment(selectedLead); setShowAppointmentModal(true); }} 
                                      style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}
                                      title="Edit lead details"
                                    >
                                      <Edit size={18} />
                                    </button>
                                    <button onClick={() => deleteLead(selectedLead.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Delete lead">
                                      <Trash2 size={18} />
                                    </button>
                                  </div>
                                </div>

                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                  <tbody>
                                    <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                      <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)', width: '140px' }}>Phone / WhatsApp</td>
                                      <td style={{ padding: '6px 0', color: 'var(--charcoal)' }}><a href={`tel:${selectedLead.patient_phone}`} style={{ textDecoration: 'underline', color: 'var(--plum-800)', fontWeight: '600' }}>{selectedLead.patient_phone}</a></td>
                                    </tr>
                                    <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                      <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Email</td>
                                      <td style={{ padding: '6px 0', color: 'var(--charcoal)' }}>{selectedLead.patient_email || 'Not provided'}</td>
                                    </tr>
                                    {(selectedLead.service_requested || selectedLead.concern_type) && (
                                      <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                        <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Interest / Concern</td>
                                        <td style={{ padding: '6px 0', color: 'var(--charcoal)' }}>{selectedLead.service_requested || selectedLead.concern_type}</td>
                                      </tr>
                                    )}
                                    {selectedLead.preferred_date && (
                                      <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                        <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Preferred Date</td>
                                        <td style={{ padding: '6px 0', color: 'var(--charcoal)' }}>{selectedLead.preferred_date}{selectedLead.preferred_time ? ` (${selectedLead.preferred_time})` : ''}</td>
                                      </tr>
                                    )}
                                    {selectedLead.appointment_date && (
                                      <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                        <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Appointment Given</td>
                                        <td style={{ padding: '6px 0', color: '#15803d', fontWeight: 'bold' }}>{formatSlot(selectedLead.appointment_date, selectedLead.appointment_time)}</td>
                                      </tr>
                                    )}
                                    {selectedLead.appointment_date && (
                                      <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                        <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Given By</td>
                                        <td style={{ padding: '6px 0', color: 'var(--charcoal)' }}>
                                          {selectedLead.appointment_given_by || NOT_RECORDED}
                                          {selectedLead.appointment_given_at ? ` (${formatGivenAt(selectedLead.appointment_given_at)})` : ''}
                                        </td>
                                      </tr>
                                    )}
                                    {selectedLead.medical_history && (
                                      <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                        <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Patient Notes</td>
                                        <td style={{ padding: '6px 0', color: 'var(--charcoal)', whiteSpace: 'pre-wrap' }}>{selectedLead.medical_history}</td>
                                      </tr>
                                    )}
                                    {selectedLead.photo_attached && (
                                      <tr style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                        <td style={{ padding: '6px 0', fontWeight: '600', color: 'var(--muted-charcoal)' }}>Attached File</td>
                                        <td style={{ padding: '6px 0' }}>
                                          <a href={selectedLead.photo_url || backendAssetUrl(`/uploads/leads/${selectedLead.photo_attached}`)} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--plum-800)', fontWeight: 'bold', textDecoration: 'underline' }}>View File</a>
                                        </td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>

                                {/* Temperature quick-toggle */}
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '6px' }}>Lead Temperature</label>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    {['Hot', 'Warm', 'Cold'].map((temp) => {
                                      const active = (selectedLead.temperature || 'Warm') === temp;
                                      return (
                                        <button
                                          key={temp}
                                          onClick={() => updateLeadCrmField(selectedLead.id, { temperature: temp }, `Marked as ${temp}`)}
                                          style={{
                                            padding: '6px 14px', fontSize: '0.78rem', fontWeight: 'bold', borderRadius: '9999px', cursor: 'pointer',
                                            border: active ? '2px solid var(--plum-900)' : '1px solid var(--silk-200)',
                                            ...getTempBadgeStyle(temp),
                                            opacity: active ? 1 : 0.65
                                          }}
                                        >
                                          {temp}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Pipeline Status quick-buttons */}
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '6px' }}>CRM Status</label>
                                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                    {LEAD_STATUSES.map((s) => (
                                      <button
                                        key={s}
                                        onClick={() => {
                                          // An appointment is only given once its date and time are saved
                                          setShowSlotForm(s === 'Appointment Given');
                                          if (s !== 'Appointment Given') void updateLeadStatus(selectedLead.id, s);
                                        }}
                                        style={{
                                          padding: '6px 10px', fontSize: '0.74rem', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--silk-200)',
                                          backgroundColor: selectedLead.status === s ? 'var(--plum-800)' : 'white',
                                          color: selectedLead.status === s ? 'white' : 'var(--muted-charcoal)',
                                          fontWeight: selectedLead.status === s ? 'bold' : 'normal'
                                        }}
                                      >
                                        {s}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* Date and time given to the patient */}
                                {showSlotForm && (
                                  <div style={{ padding: '14px', borderRadius: '8px', border: '1px solid #86efac', backgroundColor: '#f0fdf4' }}>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#15803d', marginBottom: '10px' }}>Appointment given to patient</div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
                                      <div>
                                        <label htmlFor="slot-date" style={{ fontSize: '0.74rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '4px' }}>Date</label>
                                        <input id="slot-date" type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="form-input" style={{ padding: '7px 8px', fontSize: '0.82rem' }} />
                                      </div>
                                      <div>
                                        <label htmlFor="slot-time" style={{ fontSize: '0.74rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '4px' }}>Time</label>
                                        <select id="slot-time" value={slotTime} onChange={(e) => setSlotTime(e.target.value)} className="form-select" style={{ padding: '7px 8px', fontSize: '0.82rem' }}>
                                          <option value="">Select time</option>
                                          {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                      </div>
                                      <button onClick={saveAppointmentSlot} className="btn btn-primary" style={{ padding: '9px 14px', fontSize: '0.8rem' }}>Save Appointment</button>
                                    </div>
                                  </div>
                                )}

                                {/* Source, Follow-up Date & Assigned To */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                  <div>
                                    <label style={{ fontSize: '0.74rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '4px' }}>Source</label>
                                    <select value={leadSource} onChange={(e) => setLeadSource(e.target.value)} className="form-select" style={{ padding: '7px 8px', fontSize: '0.82rem' }}>
                                      {['Website', 'WhatsApp', 'Phone Call', 'Walk-in', 'Instagram', 'Referral', 'Other'].map((src) => (
                                        <option key={src} value={src}>{src}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.74rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '4px' }}>Follow-up Date</label>
                                    <input type="date" value={leadFollowUpDate} onChange={(e) => setLeadFollowUpDate(e.target.value)} className="form-input" style={{ padding: '7px 8px', fontSize: '0.82rem' }} />
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.74rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '4px' }}>Assigned To</label>
                                    <input type="text" value={leadAssignedTo} onChange={(e) => setLeadAssignedTo(e.target.value)} placeholder="Staff name" className="form-input" style={{ padding: '7px 8px', fontSize: '0.82rem' }} />
                                  </div>
                                </div>

                                {/* Call Remarks / Follow-up Notes */}
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 'bold', color: 'var(--plum-900)', display: 'block', marginBottom: '6px' }}>Call Remarks / Follow-up Notes</label>
                                  <textarea
                                    value={leadNotes}
                                    onChange={(e) => setLeadNotes(e.target.value)}
                                    placeholder="Log call remarks, WhatsApp chat summary, appointment slot offered, follow-up plan..."
                                    style={{ width: '100%', height: '86px', padding: '10px', borderRadius: '4px', border: '1px solid var(--silk-200)', fontSize: '0.88rem', outline: 'none', resize: 'vertical' }}
                                  />
                                  <button
                                    onClick={() => updateLeadCrmField(selectedLead.id, {
                                      source: leadSource,
                                      temperature: leadTemperature,
                                      follow_up_date: leadFollowUpDate || null,
                                      assigned_to: leadAssignedTo || null,
                                      notes: leadNotes
                                    }, 'Call remarks & CRM details saved')}
                                    className="btn btn-primary"
                                    style={{ padding: '8px 16px', fontSize: '0.8rem', marginTop: '8px' }}
                                  >
                                    Save Call Remarks &amp; Follow-up
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted-charcoal)' }}>
                                <p>Select a lead from the left to manage temperature, status, follow-up date, and call remarks.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 2. DOCTORS DIRECTORY CRUD --- */}
                {activeTab === 'doctors' && (
                  <div>
                    {showDocModal ? (
                      // Inline Doctor form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentDoc ? 'Edit Doctor Details' : 'Add New Doctor'}
                          </h4>
                          <button onClick={() => setShowDocModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveDoctor} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div>
                            <label className="form-label">Doctor Name</label>
                            <input type="text" name="name" defaultValue={currentDoc?.name || ''} required className="form-input" />
                          </div>
                          <div>
                            <label className="form-label">Qualifications</label>
                            <input type="text" name="qualification" defaultValue={currentDoc?.qualification || ''} required className="form-input" placeholder="e.g. MBBS, MD (Dermatology)" />
                          </div>
                          <div>
                            <label className="form-label">Designation / Title</label>
                            <input type="text" name="designation" defaultValue={currentDoc?.designation || ''} className="form-input" placeholder="e.g. Senior Dermatologist" />
                          </div>
                          <div>
                            <label className="form-label">Clinic Branch</label>
                            <select name="branch" defaultValue={currentDoc?.branch || 'trivandrum'} className="form-select">
                              <option value="trivandrum">Pattom Center, Trivandrum</option>
                              <option value="bangalore">Whitefield Center, Bangalore</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Biography Description</label>
                            <textarea name="bio" defaultValue={currentDoc?.bio || ''} className="form-textarea" rows={3} />
                          </div>
                          <div>
                            <label className="form-label">Instagram URL</label>
                            <input type="url" name="instagram_url" defaultValue={currentDoc?.instagram_url || ''} className="form-input" placeholder="https://instagram.com/drname" />
                          </div>
                          <div>
                            <label className="form-label">Profile Image (JPEG/PNG/WEBP)</label>
                            <input type="file" name="image" ref={docImageRef} className="form-input" accept="image/*" />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentDoc ? currentDoc.active : true} id="doc-active" />
                            <label htmlFor="doc-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Set as active</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Doctor Details
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Doctor List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Doctors Directory</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Add and manage doctors in Trivandrum or Bangalore clinics</p>
                          </div>
                          {hasPermission('manage-doctors') && (
                            <button onClick={() => { resetAllForms(); setShowDocModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Doctor
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Photo</th>
                              <th style={{ padding: '12px' }}>Name</th>
                              <th style={{ padding: '12px' }}>Branch</th>
                              <th style={{ padding: '12px' }}>Qualifications</th>
                              <th style={{ padding: '12px' }}>Status</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {doctors.map((doc) => (
                              <tr key={doc.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px' }}>
                                  <img 
                                    src={doc.image_path ? backendAssetUrl(doc.image_path) : '/doctor_yogiraj.png'} 
                                    alt={doc.name} 
                                    style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--silk-200)' }} 
                                  />
                                </td>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>
                                  {doc.name}
                                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-charcoal)', fontWeight: 'normal' }}>{doc.designation || 'Specialist Consultant'}</div>
                                </td>
                                <td style={{ padding: '12px', textTransform: 'capitalize' }}>{doc.branch}</td>
                                <td style={{ padding: '12px' }}>{doc.qualification}</td>
                                <td style={{ padding: '12px' }}>
                                  <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '30px', backgroundColor: doc.active ? '#dcfce7' : '#fee2e2', color: doc.active ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                    {doc.active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button onClick={() => { resetAllForms(); setCurrentDoc(doc); setShowDocModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                    <button onClick={() => deleteDoctor(doc.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 3. TESTIMONIALS CRUD --- */}
                {activeTab === 'testimonials' && (
                  <div>
                    {showTestimonialModal ? (
                      // Inline Testimonial form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentTestimonial ? 'Edit Testimonial' : 'Add New Testimonial'}
                          </h4>
                          <button onClick={() => setShowTestimonialModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveTestimonial} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div>
                            <label className="form-label">Client Name</label>
                            <input type="text" name="name" defaultValue={currentTestimonial?.name || ''} required className="form-input" />
                          </div>
                          <div>
                            <label className="form-label">Star Rating (1 - 5)</label>
                            <select name="rating" defaultValue={currentTestimonial?.rating || 5} className="form-select">
                              <option value={5}>5 Stars (Excellent)</option>
                              <option value={4}>4 Stars (Very Good)</option>
                              <option value={3}>3 Stars (Good)</option>
                              <option value={2}>2 Stars (Fair)</option>
                              <option value={1}>1 Star (Poor)</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Treatment/Service Availed</label>
                            <input type="text" name="treatment" defaultValue={currentTestimonial?.treatment || ''} className="form-input" placeholder="e.g. PRP Hair Treatment, Hydrafacial" />
                          </div>
                          <div>
                            <label className="form-label">Review Text</label>
                            <textarea name="text" defaultValue={currentTestimonial?.text || ''} required className="form-textarea" rows={4} />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentTestimonial ? currentTestimonial.active : true} id="t-active" />
                            <label htmlFor="t-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Publish immediately</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Testimonial
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Testimonials List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Client Testimonials</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Manage client feedback and reviews displayed on homepage</p>
                          </div>
                          {hasPermission('manage-testimonials') && (
                            <button onClick={() => { resetAllForms(); setShowTestimonialModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Testimonial
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Name</th>
                              <th style={{ padding: '12px' }}>Treatment</th>
                              <th style={{ padding: '12px' }}>Rating</th>
                              <th style={{ padding: '12px' }}>Review Text</th>
                              <th style={{ padding: '12px' }}>Status</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {testimonials.map((t) => (
                              <tr key={t.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>{t.name}</td>
                                <td style={{ padding: '12px' }}>{t.treatment || 'General Care'}</td>
                                <td style={{ padding: '12px' }}>
                                  <div style={{ display: 'flex', gap: '2px', color: '#eab308' }}>
                                    {Array.from({ length: t.rating }).map((_, i) => (
                                      <Star key={i} size={14} fill="currentColor" />
                                    ))}
                                  </div>
                                </td>
                                <td style={{ padding: '12px', fontSize: '0.8rem', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.text}</td>
                                <td style={{ padding: '12px' }}>
                                  <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '30px', backgroundColor: t.active ? '#dcfce7' : '#fee2e2', color: t.active ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                    {t.active ? 'Published' : 'Hidden'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button onClick={() => { resetAllForms(); setCurrentTestimonial(t); setShowTestimonialModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                    <button onClick={() => deleteTestimonial(t.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 4. TREATMENTS (SERVICES) CRUD --- */}
                {activeTab === 'treatments' && (
                  <div>
                    {showTreatmentModal ? (
                      // Inline Treatment Form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentTreatment ? 'Edit Treatment Details' : 'Add New Clinical Treatment'}
                          </h4>
                          <button onClick={() => setShowTreatmentModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveTreatment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {!currentTreatment && (
                            <div>
                              <label className="form-label">Unique Slug ID (lowercase, hyphenated)</label>
                              <input type="text" name="id" required className="form-input" placeholder="e.g. prp-hair-therapy" />
                            </div>
                          )}
                          {currentTreatment && (
                            <input type="hidden" name="id" value={currentTreatment.id} />
                          )}
                          <div>
                            <label className="form-label">Treatment Name</label>
                            <input type="text" name="name" defaultValue={currentTreatment?.name || ''} required className="form-input" placeholder="e.g. PRP Hair Growth Therapy" />
                          </div>
                          <div>
                            <label className="form-label">Category</label>
                            <select name="category" defaultValue={currentTreatment?.category || 'skin'} className="form-select">
                              <option value="skin">Skin (Clinical Dermatology)</option>
                              <option value="hair">Hair (Hair & Scalp Care)</option>
                              <option value="laser">Laser (FDA Approved Lasers)</option>
                              <option value="aesthetics">Aesthetics (Cosmetic Cosmetology)</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Category Label Tag</label>
                            <input type="text" name="category_name" defaultValue={currentTreatment?.category_name || ''} required className="form-input" placeholder="e.g. Hair & Scalp Restoration" />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Clinic Branch</label>
                              <select name="branch" defaultValue={currentTreatment?.branch || 'trivandrum'} className="form-select">
                                <option value="trivandrum">Pattom Center, Trivandrum</option>
                                <option value="bangalore">Whitefield Center, Bangalore</option>
                                <option value="both">Both Branches</option>
                              </select>
                            </div>
                            <div>
                              <label className="form-label">Procedure Type</label>
                              <select name="procedure_type" defaultValue={currentTreatment?.procedure_type || 'cosmetic'} className="form-select">
                                <option value="dermatic">Dermatic (Clinical)</option>
                                <option value="cosmetic">Cosmetic</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Description overview</label>
                            <textarea name="description" defaultValue={currentTreatment?.description || ''} required className="form-textarea" rows={3} />
                          </div>
                          <div>
                            <label className="form-label">Scientific mechanism / How it works</label>
                            <textarea name="science" defaultValue={currentTreatment?.science || ''} required className="form-textarea" rows={3} />
                          </div>
                          <div>
                            <label className="form-label">What it treats (comma separated symptoms/concerns)</label>
                            <input type="text" name="treats" defaultValue={currentTreatment?.treats || ''} required className="form-input" placeholder="e.g. Hair fall, thinning, androgenetic alopecia" />
                          </div>
                          <div>
                            <label className="form-label">Treatment Image (JPEG/PNG/WEBP, optional)</label>
                            <input type="file" name="image" className="form-input" accept="image/*" />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentTreatment ? currentTreatment.active : true} id="tr-active" />
                            <label htmlFor="tr-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Active on site booking options</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Treatment Details
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Treatment List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Clinical Treatments</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Add and edit skin, hair, laser, and cosmetology services</p>
                          </div>
                          {hasPermission('manage-treatments') && (
                            <button onClick={() => { resetAllForms(); setShowTreatmentModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Treatment
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Name</th>
                              <th style={{ padding: '12px' }}>Category</th>
                              <th style={{ padding: '12px' }}>Status</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {treatments.map((tr) => (
                              <tr key={tr.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>{tr.name}</td>
                                <td style={{ padding: '12px', textTransform: 'capitalize' }}>
                                  {tr.category}
                                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-charcoal)' }}>{tr.category_name}</div>
                                </td>
                                <td style={{ padding: '12px' }}>
                                  <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '30px', backgroundColor: tr.active ? '#dcfce7' : '#fee2e2', color: tr.active ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                    {tr.active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button onClick={() => { resetAllForms(); setCurrentTreatment(tr); setShowTreatmentModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                    <button onClick={() => deleteTreatment(tr.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 4B. HOME PAGE CARE CATEGORIES CRUD --- */}
                {activeTab === 'carecategories' && (
                  <div>
                    {showCareCategoryModal ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentCareCategory ? `Edit Care Category: ${currentCareCategory.tab_label}` : 'Add Home Page Care Category'}
                          </h4>
                          <button onClick={() => setShowCareCategoryModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveCareCategory} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {!currentCareCategory && (
                            <div>
                              <label className="form-label">Category Slug ID (lowercase, hyphenated)</label>
                              <input type="text" name="id" required className="form-input" placeholder="e.g. skin, hair, laser, aesthetics" />
                            </div>
                          )}
                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Tab Label</label>
                              <input type="text" name="tab_label" defaultValue={currentCareCategory?.tab_label || ''} required className="form-input" placeholder="e.g. Clinical Dermatology" />
                            </div>
                            <div>
                              <label className="form-label">Sort Order</label>
                              <input type="number" name="sort_order" defaultValue={currentCareCategory?.sort_order ?? 0} className="form-input" />
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Protocol Card Title</label>
                            <input type="text" name="protocol_title" defaultValue={currentCareCategory?.protocol_title || ''} required className="form-input" placeholder="e.g. Clinical Dermatology" />
                          </div>
                          <div>
                            <label className="form-label">Protocol Card Description</label>
                            <textarea name="protocol_desc" defaultValue={currentCareCategory?.protocol_desc || ''} required className="form-textarea" rows={3} />
                          </div>
                          <div>
                            <label className="form-label">Protocol Preview Image (Upload or Path)</label>
                            {currentCareCategory?.protocol_image && (
                              <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <img src={backendAssetUrl(currentCareCategory.protocol_image_url || currentCareCategory.protocol_image)} alt="" style={{ width: '72px', height: '50px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--silk-200)' }} />
                                <span style={{ fontSize: '0.78rem', color: 'var(--muted-charcoal)' }}>{currentCareCategory.protocol_image}</span>
                              </div>
                            )}
                            <input type="file" name="image" className="form-input" accept="image/*" />
                            <input type="text" name="protocol_image" defaultValue={currentCareCategory?.protocol_image || ''} className="form-input" style={{ marginTop: '8px' }} placeholder="/skin_treatment_premium.png" />
                          </div>

                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                              <label className="form-label" style={{ margin: 0 }}>Procedure Cards (Home Page Left List)</label>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                                onClick={() => setCareItemsDraft((prev) => [...prev, { title: '', desc: '', serviceId: '' }])}
                              >
                                + Add Card
                              </button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {careItemsDraft.map((item, idx) => (
                                <div key={idx} style={{ border: '1px solid var(--silk-200)', borderRadius: '8px', padding: '12px', background: 'var(--silk-50)' }}>
                                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                                    <input
                                      type="text"
                                      className="form-input"
                                      placeholder="Procedure Title"
                                      value={item.title}
                                      onChange={(e) => setCareItemsDraft((prev) => prev.map((row, i) => i === idx ? { ...row, title: e.target.value } : row))}
                                    />
                                    <input
                                      type="text"
                                      className="form-input"
                                      placeholder="Service slug (optional)"
                                      value={item.serviceId}
                                      onChange={(e) => setCareItemsDraft((prev) => prev.map((row, i) => i === idx ? { ...row, serviceId: e.target.value } : row))}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setCareItemsDraft((prev) => prev.filter((_, i) => i !== idx))}
                                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                      title="Remove card"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                  <textarea
                                    className="form-textarea"
                                    rows={2}
                                    placeholder="Short description shown on the home page card"
                                    value={item.desc}
                                    onChange={(e) => setCareItemsDraft((prev) => prev.map((row, i) => i === idx ? { ...row, desc: e.target.value } : row))}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentCareCategory ? currentCareCategory.active : true} id="cc-active" />
                            <label htmlFor="cc-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Active on home page</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Care Category
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Care Categories</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Manage the &ldquo;Structured Clinical &amp; Aesthetic Care&rdquo; section on the home page</p>
                          </div>
                          {hasPermission('manage-treatments') && (
                            <button onClick={() => openCareCategoryForm(null)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Category
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Order</th>
                              <th style={{ padding: '12px' }}>Tab Label</th>
                              <th style={{ padding: '12px' }}>Protocol Card</th>
                              <th style={{ padding: '12px' }}>Items</th>
                              <th style={{ padding: '12px' }}>Status</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {careCategories.map((cat) => (
                              <tr key={cat.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>{cat.sort_order}</td>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>
                                  {cat.tab_label}
                                  <div style={{ fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--muted-charcoal)' }}>Key: {cat.id}</div>
                                </td>
                                <td style={{ padding: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    {cat.protocol_image && (
                                      <img src={backendAssetUrl(cat.protocol_image_url || cat.protocol_image)} alt="" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--silk-200)' }} />
                                    )}
                                    <span>{cat.protocol_title}</span>
                                  </div>
                                </td>
                                <td style={{ padding: '12px' }}>{Array.isArray(cat.services) ? cat.services.length : 0} cards</td>
                                <td style={{ padding: '12px' }}>
                                  <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '30px', backgroundColor: cat.active ? '#dcfce7' : '#fee2e2', color: cat.active ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                    {cat.active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  {hasPermission('manage-treatments') && (
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                      <button onClick={() => openCareCategoryForm(cat)} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                      <button onClick={() => deleteCareCategory(cat.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 5. MEDIA GALLERY CRUD --- */}
                {activeTab === 'gallery' && (
                  <div>
                    {showGalleryModal ? (
                      // Inline Gallery Form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentGallery ? 'Edit Gallery Details' : 'Upload New Media'}
                          </h4>
                          <button onClick={() => setShowGalleryModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveGallery} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {!currentGallery && (
                            <div>
                              <label className="form-label">Unique Slug ID (lowercase, hyphenated)</label>
                              <input type="text" name="id" required className="form-input" placeholder="e.g. lobby-trivandrum" />
                            </div>
                          )}
                          {currentGallery && (
                            <input type="hidden" name="id" value={currentGallery.id} />
                          )}
                          <div>
                            <label className="form-label">Media Title</label>
                            <input type="text" name="title" defaultValue={currentGallery?.title || ''} required className="form-input" placeholder="e.g. Main Lobby Reception Area" />
                          </div>
                          <div>
                            <label className="form-label">Media Type</label>
                            <select name="type" defaultValue={currentGallery?.type || 'image'} disabled={!!currentGallery} className="form-select">
                              <option value="image">Image (Photograph)</option>
                              <option value="video">Video (MP4 Clip)</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Category</label>
                            <select name="category" defaultValue={currentGallery?.category || 'infrastructure'} className="form-select">
                              <option value="infrastructure">Infrastructure (Workspaces & Clinics)</option>
                              <option value="treatments">Treatments (Procedures in Action)</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Media Description</label>
                            <textarea name="description" defaultValue={currentGallery?.description || ''} required className="form-textarea" rows={3} />
                          </div>
                          <div>
                            <label className="form-label">Thumbnail Image (JPEG/PNG/WEBP)</label>
                            <input type="file" name="thumbnail" ref={galleryThumbRef} required={!currentGallery} className="form-input" accept="image/*" />
                          </div>
                          {(!currentGallery || currentGallery.type === 'video') && (
                            <div>
                              <label className="form-label">Video Clip (MP4/WebM, Max 10MB)</label>
                              <input type="file" name="video" ref={galleryVideoRef} className="form-input" accept="video/*" />
                            </div>
                          )}
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Gallery Media
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Gallery List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Media Gallery</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Manage photos & videos displayed in clinical workspace gallery</p>
                          </div>
                          {hasPermission('manage-gallery') && (
                            <button onClick={() => { resetAllForms(); setShowGalleryModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Media
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Thumbnail</th>
                              <th style={{ padding: '12px' }}>Title</th>
                              <th style={{ padding: '12px' }}>Type</th>
                              <th style={{ padding: '12px' }}>Category</th>
                              <th style={{ padding: '12px' }}>Description</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {gallery.map((item) => (
                              <tr key={item.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px' }}>
                                  <img 
                                    src={backendAssetUrl(item.thumbnail_path)} 
                                    alt={item.title} 
                                    style={{ width: '60px', height: '40px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--silk-200)' }} 
                                  />
                                </td>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>{item.title}</td>
                                <td style={{ padding: '12px', textTransform: 'capitalize' }}>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {item.type === 'video' ? <Video size={14} /> : <Image size={14} />} {item.type}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', textTransform: 'capitalize' }}>{item.category}</td>
                                <td style={{ padding: '12px', fontSize: '0.8rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.description}</td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <button onClick={() => { resetAllForms(); setCurrentGallery(item); setShowGalleryModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                    <button onClick={() => deleteGallery(item.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 5B. FOLLOW OUR JOURNEY (INSTAGRAM CARDS) CRUD --- */}
                {activeTab === 'journey' && (
                  <div>
                    {showJourneyModal ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentJourneyPost ? 'Edit Instagram Card' : 'Add Instagram Card'}
                          </h4>
                          <button onClick={() => setShowJourneyModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveJourneyPost} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Card Title / Tooltip</label>
                              <input type="text" name="title" defaultValue={currentJourneyPost?.title || ''} required className="form-input" placeholder="e.g. Expert Clinical Consultation" />
                            </div>
                            <div>
                              <label className="form-label">Sort Order</label>
                              <input type="number" name="sort_order" defaultValue={currentJourneyPost?.sort_order ?? 0} className="form-input" />
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Alt Text (Optional)</label>
                            <input type="text" name="alt" defaultValue={currentJourneyPost?.alt || ''} className="form-input" placeholder="e.g. YCDC Dermatologist in Consultation" />
                          </div>
                          <div>
                            <label className="form-label">Instagram Post / Profile URL</label>
                            <input type="url" name="link_url" defaultValue={currentJourneyPost?.link_url || 'https://www.instagram.com/ycdc_in/'} className="form-input" placeholder="https://www.instagram.com/ycdc_in/" />
                          </div>
                          <div>
                            <label className="form-label">Image (Upload or Path)</label>
                            {currentJourneyPost?.image_path && (
                              <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <img src={backendAssetUrl(currentJourneyPost.image_url || currentJourneyPost.image_path)} alt="" style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--silk-200)' }} />
                                <span style={{ fontSize: '0.78rem', color: 'var(--muted-charcoal)' }}>{currentJourneyPost.image_path}</span>
                              </div>
                            )}
                            <input type="file" name="image" className="form-input" accept="image/*" />
                            <input type="text" name="image_path" defaultValue={currentJourneyPost?.image_path || ''} className="form-input" style={{ marginTop: '8px' }} placeholder="/journey_doc_office.jpg" />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentJourneyPost ? currentJourneyPost.active : true} id="jp-active" />
                            <label htmlFor="jp-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Active on home page</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Instagram Card
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Follow Our Journey</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Manage the Instagram image cards on the home page</p>
                          </div>
                          {hasPermission('manage-gallery') && (
                            <button onClick={() => { resetAllForms(); setCurrentJourneyPost(null); setShowJourneyModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Card
                            </button>
                          )}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '18px' }}>
                          {journeyPosts.map((post) => (
                            <div key={post.id} style={{ border: '1px solid var(--silk-200)', borderRadius: '10px', overflow: 'hidden', background: 'white', display: 'flex', flexDirection: 'column' }}>
                              <div style={{ position: 'relative', height: '160px', background: 'var(--silk-100)' }}>
                                <img src={backendAssetUrl(post.image_url || post.image_path)} alt={post.alt || post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                <span style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '9999px', background: 'rgba(0,0,0,0.68)', color: 'white', fontWeight: 'bold' }}>
                                  #{post.sort_order}
                                </span>
                                <span style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '9999px', backgroundColor: post.active ? '#dcfce7' : '#fee2e2', color: post.active ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                  {post.active ? 'Active' : 'Hidden'}
                                </span>
                              </div>
                              <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                                <div>
                                  <div style={{ fontWeight: 'bold', color: 'var(--plum-900)', fontSize: '0.9rem' }}>{post.title}</div>
                                  <a href={post.link_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.75rem', color: 'var(--gold-600)', wordBreak: 'break-all' }}>{post.link_url}</a>
                                </div>
                                {hasPermission('manage-gallery') && (
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', borderTop: '1px solid var(--silk-200)', paddingTop: '8px' }}>
                                    <button onClick={() => { resetAllForms(); setCurrentJourneyPost(post); setShowJourneyModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                    <button onClick={() => deleteJourneyPost(post.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 6. BLOGS CRUD WORKSPACE --- */}
                {activeTab === 'blogs' && (
                  <div>
                    {showBlogModal ? (
                      // Inline Blog Form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentBlog ? 'Edit Blog Article' : 'Publish Blog Post'}
                          </h4>
                          <button onClick={() => setShowBlogModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveBlog} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {!currentBlog && (
                            <div>
                              <label className="form-label">Unique Slug ID (lowercase, hyphenated)</label>
                              <input type="text" name="id" required className="form-input" placeholder="e.g. hair-fall-prevention-tips" />
                            </div>
                          )}
                          {currentBlog && (
                            <input type="hidden" name="id" value={currentBlog.id} />
                          )}
                          <div>
                            <label className="form-label">Blog Title</label>
                            <input type="text" name="title" defaultValue={currentBlog?.title || ''} required className="form-input" placeholder="e.g. 5 Dermatologist Tips for Healthy Glowing Skin" />
                          </div>
                          <div>
                            <label className="form-label">Author Name</label>
                            <input type="text" name="author" defaultValue={currentBlog?.author || 'Dr. K. Yogiraj & Team'} required className="form-input" />
                          </div>
                          <div>
                            <label className="form-label">Read Time</label>
                            <input type="text" name="read_time" defaultValue={currentBlog?.read_time || '5 min read'} required className="form-input" />
                          </div>
                          <div>
                            <label className="form-label">Category</label>
                            <select name="category" defaultValue={currentBlog?.category || 'skin'} className="form-select">
                              <option value="skin">Skin (Clinical Dermatology)</option>
                              <option value="hair">Hair (Hair & Scalp Care)</option>
                              <option value="anti-aging">Anti-Aging (Anti-Aging Treatments)</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Category Label Tag</label>
                            <input type="text" name="category_label" defaultValue={currentBlog?.category_label || 'Skin Care'} required className="form-input" placeholder="e.g. Skin Wellness" />
                          </div>
                          <div>
                            <label className="form-label">Article Excerpt</label>
                            <textarea name="excerpt" defaultValue={currentBlog?.excerpt || ''} required className="form-textarea" rows={2} />
                          </div>
                          <div>
                            <label className="form-label">Article Body Content (paragraphs separated by double return)</label>
                            <textarea name="body_content" defaultValue={Array.isArray(currentBlog?.body_content) ? currentBlog.body_content.join('\n\n') : ''} required className="form-textarea" rows={8} placeholder="Write contents here. Empty lines create new paragraphs." />
                          </div>
                          <div>
                            <label className="form-label">Cover Image (JPEG/PNG/WEBP)</label>
                            <input type="file" name="image" ref={blogImageRef} required={!currentBlog} className="form-input" accept="image/*" />
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Publish Blog Post
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Blog List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Blogs & Editorial</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Publish and edit skin care and hair wellness articles</p>
                          </div>
                          {hasPermission('manage-blogs') && (
                            <button onClick={() => { resetAllForms(); setShowBlogModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Publish Post
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Cover</th>
                              <th style={{ padding: '12px' }}>Title</th>
                              <th style={{ padding: '12px' }}>Author</th>
                              <th style={{ padding: '12px' }}>Category</th>
                              <th style={{ padding: '12px' }}>Read Time</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {blogs.map((b) => (
                              <tr key={b.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px' }}>
                                  <img 
                                    src={backendAssetUrl(b.image_path)} 
                                    alt={b.title} 
                                    style={{ width: '60px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} 
                                  />
                                </td>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>{b.title}</td>
                                <td style={{ padding: '12px' }}>{b.author}</td>
                                <td style={{ padding: '12px', textTransform: 'capitalize' }}>{b.category}</td>
                                <td style={{ padding: '12px' }}>{b.read_time}</td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  {hasPermission('manage-blogs') && (
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                      <button onClick={() => { resetAllForms(); setCurrentBlog(b); setShowBlogModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                      <button onClick={() => deleteBlog(b.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 7. BEFORE & AFTER --- */}
                {activeTab === 'casestudies' && (
                  <div>
                    {showCaseStudyModal ? (
                      // Inline Case Study Form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentCaseStudy ? 'Edit Case Study Details' : 'Add New Case Study (Before & After)'}
                          </h4>
                          <button onClick={() => setShowCaseStudyModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveCaseStudy} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {!currentCaseStudy && (
                            <div>
                              <label className="form-label">Unique Slug ID (lowercase, hyphenated)</label>
                              <input type="text" name="id" required className="form-input" placeholder="e.g. acne-scar-resurfacing" />
                            </div>
                          )}
                          {currentCaseStudy && (
                            <input type="hidden" name="id" value={currentCaseStudy.id} />
                          )}
                          <div>
                            <label className="form-label">Case Study Title</label>
                            <input type="text" name="title" defaultValue={currentCaseStudy?.title || ''} required className="form-input" placeholder="e.g. Deep Acne Scar Resurfacing" />
                          </div>
                          <div>
                            <label className="form-label">Category</label>
                            <select name="category" defaultValue={currentCaseStudy?.category || 'hair'} className="form-select">
                              <option value="hair">Hair (Hair Care / Transplants)</option>
                              <option value="skin">Skin (Skin Care / Resurfacing)</option>
                              <option value="laser">Laser (Laser Treatments)</option>
                              <option value="aesthetics">Aesthetics (Cosmetic Rejuvenation)</option>
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Category Label Tag</label>
                            <input type="text" name="category_label" defaultValue={currentCaseStudy?.category_label || ''} required className="form-input" placeholder="e.g. GFC Therapy, Laser Resurfacing" />
                          </div>
                          <div>
                            <label className="form-label">Case Study Description</label>
                            <textarea name="description" defaultValue={currentCaseStudy?.description || ''} required className="form-textarea" rows={3} />
                          </div>
                          <div>
                            <label className="form-label">Consultant Doctor</label>
                            <input type="text" name="doctor" defaultValue={currentCaseStudy?.doctor || 'Dr. K. Yogiraj & Team'} required className="form-input" />
                          </div>
                          <div>
                            <label className="form-label">Technology & Methods Used</label>
                            <input type="text" name="technology" defaultValue={currentCaseStudy?.technology || ''} required className="form-input" placeholder="e.g. Secret Fractional RF Microneedling" />
                          </div>
                          <div>
                            <label className="form-label">Number of Sessions required</label>
                            <input type="text" name="sessions" defaultValue={currentCaseStudy?.sessions || ''} required className="form-input" placeholder="e.g. 3 Sessions (spaced 4 weeks apart)" />
                          </div>
                          <div>
                            <label className="form-label">Diagnosis / Patient Concern</label>
                            <input type="text" name="concern" defaultValue={currentCaseStudy?.concern || ''} required className="form-input" placeholder="e.g. Severe rolling scars & blemishes" />
                          </div>
                          <div>
                            <label className="form-label">Before Photograph (JPEG/PNG/WEBP)</label>
                            <input type="file" name="before_image" ref={beforeImageRef} required={!currentCaseStudy} className="form-input" accept="image/*" />
                          </div>
                          <div>
                            <label className="form-label">After Photograph (JPEG/PNG/WEBP)</label>
                            <input type="file" name="after_image" ref={afterImageRef} required={!currentCaseStudy} className="form-input" accept="image/*" />
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentCaseStudy ? currentCaseStudy.active : true} id="cs-active" />
                            <label htmlFor="cs-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Active on site comparison slider</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Case Study Details
                          </button>
                        </form>
                      </div>
                    ) : (
                      // Case Study List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Before & After Case Studies</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Configure clinical resurfacing results and comparative slider galleries</p>
                          </div>
                          {hasPermission('manage-case-studies') && (
                            <button onClick={() => { resetAllForms(); setShowCaseStudyModal(true); }} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Case Study
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Before/After Photos</th>
                              <th style={{ padding: '12px' }}>Title</th>
                              <th style={{ padding: '12px' }}>Category</th>
                              <th style={{ padding: '12px' }}>Doctor</th>
                              <th style={{ padding: '12px' }}>Concern</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {caseStudies.map((cs) => (
                              <tr key={cs.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px' }}>
                                  <div style={{ display: 'flex', gap: '4px' }}>
                                    <img src={backendAssetUrl(cs.before_img_path)} alt="Before" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                                    <img src={backendAssetUrl(cs.after_img_path)} alt="After" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                                  </div>
                                </td>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>{cs.title}</td>
                                <td style={{ padding: '12px', textTransform: 'capitalize' }}>{cs.category}</td>
                                <td style={{ padding: '12px' }}>{cs.doctor}</td>
                                <td style={{ padding: '12px' }}>{cs.concern}</td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  {hasPermission('manage-case-studies') && (
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                      <button onClick={() => { resetAllForms(); setCurrentCaseStudy(cs); setShowCaseStudyModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                      <button onClick={() => deleteCaseStudy(cs.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 7B. RESULT ARCHIVES (BEFORE & AFTER GALLERIES) CRUD --- */}
                {activeTab === 'resultarchives' && (
                  <div>
                    {showResultArchiveModal ? (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            {currentResultArchive ? `Edit Archive: ${currentResultArchive.badge}` : 'Add Result Archive Gallery'}
                          </h4>
                          <button onClick={() => setShowResultArchiveModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveResultArchive} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {!currentResultArchive && (
                            <div>
                              <label className="form-label">Archive Slug ID (lowercase, hyphenated)</label>
                              <input type="text" name="id" required className="form-input" placeholder="e.g. hair-restoration-archive" />
                            </div>
                          )}
                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Section Badge</label>
                              <input type="text" name="badge" defaultValue={currentResultArchive?.badge || ''} required className="form-input" placeholder="e.g. Hair Restoration Archive" />
                            </div>
                            <div>
                              <label className="form-label">Sort Order</label>
                              <input type="number" name="sort_order" defaultValue={currentResultArchive?.sort_order ?? 0} className="form-input" />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <div>
                              <label className="form-label">Heading (First Part)</label>
                              <input type="text" name="title" defaultValue={currentResultArchive?.title || ''} required className="form-input" placeholder="e.g. Hairline & Follicular" />
                            </div>
                            <div>
                              <label className="form-label">Heading Highlight (Optional)</label>
                              <input type="text" name="title_highlight" defaultValue={currentResultArchive?.title_highlight || ''} className="form-input" placeholder="e.g. Outcomes" />
                            </div>
                          </div>
                          <div>
                            <label className="form-label">Description / Analysis Summary</label>
                            <textarea name="description" defaultValue={currentResultArchive?.description || ''} className="form-textarea" rows={3} placeholder="Summary or clinical analysis for this gallery..." />
                          </div>

                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                              <label className="form-label" style={{ margin: 0 }}>Existing Photos &amp; Analysis Captions</label>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                                onClick={() => setArchiveImagesDraft((prev) => [...prev, { path: '', alt: '', caption: '' }])}
                              >
                                + Add Image Path
                              </button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {archiveImagesDraft.map((img, idx) => (
                                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '56px 1fr 1fr auto', gap: '10px', alignItems: 'center', border: '1px solid var(--silk-200)', borderRadius: '8px', padding: '10px', background: 'var(--silk-50)' }}>
                                  {img.path ? (
                                    <img src={backendAssetUrl(img.url || img.path)} alt="" style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--silk-200)' }} />
                                  ) : (
                                    <div style={{ width: '56px', height: '56px', borderRadius: '6px', border: '1px solid var(--silk-200)', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: 'var(--muted-charcoal)' }}>IMG</div>
                                  )}
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <input
                                      type="text"
                                      className="form-input"
                                      placeholder="/hair_before.png"
                                      value={img.path}
                                      onChange={(e) => setArchiveImagesDraft((prev) => prev.map((row, i) => i === idx ? { ...row, path: e.target.value, url: e.target.value } : row))}
                                    />
                                    <input
                                      type="text"
                                      className="form-input"
                                      placeholder="Alt text (optional)"
                                      value={img.alt}
                                      onChange={(e) => setArchiveImagesDraft((prev) => prev.map((row, i) => i === idx ? { ...row, alt: e.target.value } : row))}
                                    />
                                  </div>
                                  <textarea
                                    className="form-textarea"
                                    rows={2}
                                    placeholder="Optional analysis / caption shown in lightbox"
                                    value={img.caption}
                                    onChange={(e) => setArchiveImagesDraft((prev) => prev.map((row, i) => i === idx ? { ...row, caption: e.target.value } : row))}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setArchiveImagesDraft((prev) => prev.filter((_, i) => i !== idx))}
                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                    title="Remove image"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="form-label">Upload New Photos (Multiple allowed, JPEG/PNG/WEBP)</label>
                            <input type="file" name="new_images[]" multiple className="form-input" accept="image/*" />
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input type="checkbox" name="active" defaultChecked={currentResultArchive ? currentResultArchive.active : true} id="ra-active" />
                            <label htmlFor="ra-active" style={{ fontSize: '0.85rem', color: 'var(--charcoal)', cursor: 'pointer' }}>Active on Before &amp; After page</label>
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save Result Archive
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>Result Archives</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Manage Hair Restoration Archive, Skin &amp; Trichology Evidence, and future outcome galleries</p>
                          </div>
                          {hasPermission('manage-case-studies') && (
                            <button onClick={() => openResultArchiveForm(null)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PlusCircle size={16} /> Add Archive
                            </button>
                          )}
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Order</th>
                              <th style={{ padding: '12px' }}>Badge</th>
                              <th style={{ padding: '12px' }}>Heading</th>
                              <th style={{ padding: '12px' }}>Photos</th>
                              <th style={{ padding: '12px' }}>Status</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {resultArchives.map((archive) => (
                              <tr key={archive.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>{archive.sort_order}</td>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-900)' }}>
                                  {archive.badge}
                                  <div style={{ fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--muted-charcoal)' }}>Key: {archive.id}</div>
                                </td>
                                <td style={{ padding: '12px' }}>
                                  {archive.title} <span style={{ color: 'var(--gold-600)' }}>{archive.title_highlight}</span>
                                </td>
                                <td style={{ padding: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {(archive.images || []).slice(0, 3).map((img: any, idx: number) => (
                                      <img key={idx} src={backendAssetUrl(img.url || img.path)} alt="" style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--silk-200)' }} />
                                    ))}
                                    <span style={{ fontSize: '0.8rem', marginLeft: '4px' }}>{(archive.images || []).length} photos</span>
                                  </div>
                                </td>
                                <td style={{ padding: '12px' }}>
                                  <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '30px', backgroundColor: archive.active ? '#dcfce7' : '#fee2e2', color: archive.active ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                    {archive.active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  {hasPermission('manage-case-studies') && (
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                      <button onClick={() => openResultArchiveForm(archive)} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                      <button onClick={() => deleteResultArchive(archive.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* --- 8. SEO CONFIGURATIONS --- */}
                {activeTab === 'staff' && isSuperAdmin && (
                  <StaffAccounts currentUserId={user.id} refreshKey={refreshKey} onToast={showToastMessage} />
                )}

                {activeTab === 'seo' && (
                  <div>
                    {showSeoModal ? (
                      // Inline SEO Form
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                            Configure SEO: /{currentSeo?.route_name === 'home' ? '' : currentSeo?.route_name} Page
                          </h4>
                          <button onClick={() => setShowSeoModal(false)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Cancel</button>
                        </div>
                        <form onSubmit={saveSeo} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div>
                            <label className="form-label">Document Title tag (Tab Title)</label>
                            <input type="text" name="title" defaultValue={currentSeo?.title || ''} required className="form-input" />
                          </div>
                          <div>
                            <label className="form-label">Meta Description</label>
                            <textarea name="meta_description" defaultValue={currentSeo?.meta_description || ''} required className="form-textarea" rows={4} />
                          </div>
                          <div>
                            <label className="form-label">Meta Keywords</label>
                            <input type="text" name="keywords" defaultValue={currentSeo?.keywords || ''} className="form-input" placeholder="YCDC, skin care, dermatology" />
                          </div>
                          <button type="submit" className="btn btn-accent" style={{ width: '100%', marginTop: '10px' }}>
                            Save SEO Settings
                          </button>
                        </form>
                      </div>
                    ) : (
                      // SEO List View
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <div>
                            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--plum-900)', fontSize: '1.8rem' }}>SEO Configurations</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--muted-charcoal)', margin: 0 }}>Configure webpage tab titles, meta tags, and search engine crawler keywords</p>
                          </div>
                        </div>

                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid var(--silk-200)', color: 'var(--plum-900)', fontWeight: 'bold' }}>
                              <th style={{ padding: '12px' }}>Route Path</th>
                              <th style={{ padding: '12px' }}>Document Tab Title</th>
                              <th style={{ padding: '12px' }}>Meta Description</th>
                              <th style={{ padding: '12px' }}>Meta Keywords</th>
                              <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {seoConfigs.map((cfg) => (
                              <tr key={cfg.id} style={{ borderBottom: '1px solid var(--silk-200)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold', color: 'var(--plum-800)' }}>/{cfg.route_name === 'home' ? '' : cfg.route_name}</td>
                                <td style={{ padding: '12px' }}>{cfg.title}</td>
                                <td style={{ padding: '12px', fontSize: '0.8rem', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cfg.meta_description}</td>
                                <td style={{ padding: '12px', fontSize: '0.8rem', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cfg.keywords || 'None'}</td>
                                <td style={{ padding: '12px', textAlign: 'right' }}>
                                  {hasPermission('manage-seo') && (
                                    <button onClick={() => { resetAllForms(); setCurrentSeo(cfg); setShowSeoModal(true); }} style={{ background: 'none', border: 'none', color: 'var(--plum-800)', cursor: 'pointer' }}><Edit size={16} /></button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

              </>
            )}

          </div>

        </div>

      </div>

      {/* ================= READ-ONLY POPUP MODALS ================= */}

      {/* 0. Calendar Date Appointment Viewer Modal */}
      {selectedCalDate && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(26, 8, 21, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '20px' }}>
          <div style={{ width: '100%', maxWidth: '520px', background: 'white', padding: '30px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '14px', marginBottom: '20px' }}>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: 'var(--plum-900)' }}>
                Appointments: {selectedCalDate}
              </h4>
              <button onClick={() => setSelectedCalDate(null)} style={{ background: 'none', border: 'none', color: 'var(--muted-charcoal)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '420px', overflowY: 'auto' }}>
              {leads.filter(l => calendarDate(l) === selectedCalDate).map((appt) => {
                let notifTime = 'Pending Confirmation';
                try {
                  const slot = appt.appointment_time || appt.preferred_time;
                  const dateObj = new Date(calendarDate(appt)!);
                  if (!isNaN(dateObj.getTime())) {
                    dateObj.setDate(dateObj.getDate() - 1);
                    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                    const formattedDate = `${monthNames[dateObj.getMonth()]} ${dateObj.getDate()}, ${dateObj.getFullYear()}`;
                    const timePart = slot === 'Flexible' || !slot ? '09:00 AM' : slot;
                    notifTime = `${formattedDate} at ${timePart} (24 hours prior)`;
                  }
                } catch {
                  notifTime = 'Pending Confirmation';
                }

                return (
                  <div key={appt.id} style={{ padding: '16px', border: '1px solid var(--silk-200)', borderRadius: '8px', backgroundColor: 'var(--silk-50)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--silk-200)', paddingBottom: '8px', marginBottom: '10px' }}>
                      <strong style={{ color: 'var(--plum-900)', fontSize: '1rem' }}>👤 {appt.patient_name}</strong>
                      <span style={{
                        fontSize: '0.65rem', padding: '2px 8px', borderRadius: '10px', fontWeight: 'bold',
                        backgroundColor: appt.status === 'Pending' ? '#fef3c7' : appt.status === 'Contacted' ? '#dbeafe' : appt.status === 'Appointment Given' ? '#dcfce7' : '#f3f4f6',
                        color: appt.status === 'Pending' ? '#b45309' : appt.status === 'Contacted' ? '#1d4ed8' : appt.status === 'Appointment Given' ? '#15803d' : '#374151',
                      }}>{appt.status}</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                      <div>📞 Phone: <a href={`tel:${appt.patient_phone}`} style={{ textDecoration: 'underline', color: 'var(--plum-800)', fontWeight: '500' }}>{appt.patient_phone}</a></div>
                      <div>✉️ Email: <span style={{ color: 'var(--charcoal)' }}>{appt.patient_email || 'Not provided'}</span></div>
                      <div>📍 Branch: <span style={{ color: 'var(--charcoal)' }}>{appt.branch}</span></div>
                      <div>🩺 Doctor: <span style={{ color: 'var(--charcoal)' }}>{appt.doctor_requested || 'Not specified'}</span></div>
                      <div>⚙️ Service: <span style={{ color: 'var(--charcoal)' }}>{appt.service_requested || 'General Consultation'}</span></div>
                      <div>⏱️ {appt.appointment_date ? 'Time Given' : 'Time Requested'}: <span style={{ color: 'var(--plum-800)', fontWeight: 'bold' }}>{(appt.appointment_date ? appt.appointment_time : appt.preferred_time) || 'Flexible'}</span></div>
                      {appt.appointment_date && <div>🧑‍💼 Given By: <span style={{ color: 'var(--charcoal)', fontWeight: 'bold' }}>{appt.appointment_given_by || NOT_RECORDED}</span></div>}
                      <div>⚠️ Consultation Status: <strong style={{ color: appt.status === 'Appointment Given' ? '#15803d' : '#b45309' }}>{appt.status === 'Appointment Given' ? 'Appointment Given (Time Slot Booked)' : 'Pending Branch Confirmation'}</strong></div>
                      
                      <div>
                        <AppointmentSlotEditor
                          label={appt.appointment_date ? 'Change Date & Time' : 'Give Appointment'}
                          initialDate={calendarDate(appt) || ''}
                          initialTime={appt.appointment_time || appt.preferred_time || ''}
                          onSave={(date, time) => moveAppointment(appt.id, date, time)}
                        />
                      </div>

                      <div style={{ marginTop: '8px', padding: '8px', backgroundColor: 'rgba(92, 26, 68, 0.05)', borderRadius: '4px', borderLeft: '3px solid var(--plum-800)' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '0.75rem', color: 'var(--plum-900)' }}>📩 Email Notification Reminder Schedule</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--charcoal)', marginTop: '2px' }}>{notifTime}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={() => setSelectedCalDate(null)} className="btn btn-outline" style={{ width: '100%', marginTop: '20px' }}>Close</button>
          </div>
        </div>
      )}

    </div>
  );
}
