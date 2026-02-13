import { useState, useCallback, useEffect } from 'react';
import type { SavedForm, FormTemplate, Prescription, User, JobTitle, Notice, ShiftStatus, ApprovalRequest, Patient, Diagnosis, DiagnosisCategory, Treatment, Examination, LabValue, Disease, AuditLog, Notification, ChatMessage, SharedNote, SystemSettings, CustomStatus, WorkShift, SinglePatientAccount, PatientPortalAccess, LabOrder, ImagingStudy, Referral, UserGroup, ChatChannel, Appointment, ElectronicSignature, FormVersion, PatientAccount, PatientDocument, PatientQuestion, PatientHealthTracker, PatientReminder } from '@/types';

// Generic hook for localStorage
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      setStoredValue(prev => {
        const valueToStore = value instanceof Function ? value(prev) : value;
        localStorage.setItem(key, JSON.stringify(valueToStore));
        return valueToStore;
      });
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  }, [key]);

  return [storedValue, setValue];
}

// Job titles hook
export function useJobTitles() {
  const [jobTitles, setJobTitles] = useLocalStorage<JobTitle[]>('hus_jobtitles', [
    { id: 'jyl', name: 'Johtava ylilääkäri', level: 100, color: '#7c3aed', canCreate: true },
    { id: 'erikoislaakari', name: 'Erikoislääkäri', level: 80, color: '#0066b3', canCreate: true },
    { id: 'laakari', name: 'Lääkäri', level: 60, color: '#0891b2' },
    { id: 'ensihoitaja', name: 'Perustason ensihoitaja', level: 40, color: '#059669' },
    { id: 'hoitaja', name: 'Hoitaja', level: 30, color: '#d97706' },
  ]);

  const addJobTitle = useCallback((title: Omit<JobTitle, 'id'>) => {
    const newTitle: JobTitle = {
      ...title,
      id: Math.random().toString(36).substr(2, 9),
    };
    setJobTitles(prev => [...prev, newTitle]);
    return newTitle.id;
  }, [setJobTitles]);

  const updateJobTitle = useCallback((id: string, updates: Partial<JobTitle>) => {
    setJobTitles(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, [setJobTitles]);

  const deleteJobTitle = useCallback((id: string) => {
    setJobTitles(prev => prev.filter(t => t.id !== id));
  }, [setJobTitles]);

  const getJobTitleById = useCallback((id: string) => {
    return jobTitles.find(t => t.id === id);
  }, [jobTitles]);

  return {
    jobTitles,
    addJobTitle,
    updateJobTitle,
    deleteJobTitle,
    getJobTitleById,
  };
}

// Saved forms hook
export function useSavedForms() {
  const [forms, setForms] = useLocalStorage<SavedForm[]>('hus_forms', []);

  const addForm = useCallback((form: Omit<SavedForm, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newForm: SavedForm = {
      ...form,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setForms(prev => [newForm, ...prev]);
    return newForm.id;
  }, [setForms]);

  const updateForm = useCallback((id: string, data: Partial<SavedForm>) => {
    setForms(prev => prev.map(form => 
      form.id === id ? { ...form, ...data, updatedAt: new Date() } : form
    ));
  }, [setForms]);

  const deleteForm = useCallback((id: string) => {
    setForms(prev => prev.filter(form => form.id !== id));
  }, [setForms]);

  const archiveForm = useCallback((id: string) => {
    setForms(prev => prev.map(form => 
      form.id === id ? { ...form, isArchived: true, updatedAt: new Date() } : form
    ));
  }, [setForms]);

  const unarchiveForm = useCallback((id: string) => {
    setForms(prev => prev.map(form => 
      form.id === id ? { ...form, isArchived: false, updatedAt: new Date() } : form
    ));
  }, [setForms]);

  const getFormById = useCallback((id: string) => {
    return forms.find(form => form.id === id);
  }, [forms]);

  const renameForm = useCallback((id: string, patientName: string) => {
    setForms(prev => prev.map(form => 
      form.id === id ? { ...form, patientName, updatedAt: new Date() } : form
    ));
  }, [setForms]);

  const searchForms = useCallback((query: string, includeArchived = false) => {
    const searchLower = query.toLowerCase();
    return forms.filter(form => {
      if (!includeArchived && form.isArchived) return false;
      return (
        form.patientName?.toLowerCase().includes(searchLower) ||
        form.templateName?.toLowerCase().includes(searchLower) ||
        form.createdByName?.toLowerCase().includes(searchLower)
      );
    });
  }, [forms]);

  return {
    forms: forms.filter(f => !f.isArchived),
    archivedForms: forms.filter(f => f.isArchived),
    allForms: forms,
    addForm,
    updateForm,
    deleteForm,
    archiveForm,
    unarchiveForm,
    getFormById,
    renameForm,
    searchForms,
  };
}

// Templates hook
export function useTemplates() {
  const [templates, setTemplates] = useLocalStorage<FormTemplate[]>('hus_templates', []);

  // Initialize default templates if none exist
  useEffect(() => {
    if (templates.length === 0) {
      const defaultTemplates: FormTemplate[] = [
        {
          id: 'poliisi-tt',
          name: 'Poliisi työterveys',
          description: 'Työterveystarkastuslomake poliisiviranomaisille',
          sections: [],
          createdBy: 'system',
          createdAt: new Date(),
          isDefault: true,
          category: 'tt',
          allowedRoles: ['JYL', 'LÄÄKÄRI', 'ERIKOISLÄÄKÄRI'],
          hasApprovalFlow: true,
        },
        {
          id: 'psykologi',
          name: 'Psykologin arviointi',
          description: 'Psykologin arviointilomake',
          sections: [],
          createdBy: 'system',
          createdAt: new Date(),
          isDefault: true,
          category: 'psykologi',
          allowedRoles: ['JYL', 'LÄÄKÄRI', 'ERIKOISLÄÄKÄRI'],
          hasApprovalFlow: true,
        },
        {
          id: 'vuorotulo',
          name: 'Vuoroon tulo',
          description: 'Vuoroon ilmoittautumislomake',
          sections: [],
          createdBy: 'system',
          createdAt: new Date(),
          isDefault: true,
          category: 'vuoro',
          allowedRoles: ['JYL', 'LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'HOITAJA', 'ENSIHOITAJA'],
        },
        {
          id: 'raportti',
          name: 'Tapahtumaraportti',
          description: 'Yleinen tapahtumaraporttilomake',
          sections: [],
          createdBy: 'system',
          createdAt: new Date(),
          isDefault: true,
          category: 'raportti',
          allowedRoles: ['JYL', 'LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'HOITAJA', 'ENSIHOITAJA'],
        },
      ];
      setTemplates(defaultTemplates);
    }
  }, []);

  const addTemplate = useCallback((template: Omit<FormTemplate, 'id' | 'createdAt'>) => {
    const newTemplate: FormTemplate = {
      ...template,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setTemplates(prev => [...prev, newTemplate]);
    return newTemplate.id;
  }, [setTemplates]);

  const updateTemplate = useCallback((id: string, data: Partial<FormTemplate>) => {
    setTemplates(prev => prev.map(template => 
      template.id === id ? { ...template, ...data } : template
    ));
  }, [setTemplates]);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(template => template.id !== id));
  }, [setTemplates]);

  const getTemplateById = useCallback((id: string) => {
    return templates.find(template => template.id === id);
  }, [templates]);

  const getTemplatesByCategory = useCallback((category: string) => {
    return templates.filter(t => t.category === category);
  }, [templates]);

  const canUserFillTemplate = useCallback((templateId: string, userRole: string) => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return false;
    if (!template.allowedRoles || template.allowedRoles.length === 0) return true;
    return template.allowedRoles.includes(userRole);
  }, [templates]);

  // Export template to JSON
  const exportTemplate = useCallback((templateId: string): string | null => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return null;
    return JSON.stringify(template, null, 2);
  }, [templates]);

  // Export all templates to JSON
  const exportAllTemplates = useCallback((): string => {
    return JSON.stringify(templates, null, 2);
  }, [templates]);

  // Import template from JSON
  const importTemplate = useCallback((jsonString: string, userId: string): string | null => {
    try {
      const imported = JSON.parse(jsonString);
      // Validate required fields
      if (!imported.name || !imported.sections) {
        throw new Error('Invalid template format');
      }
      
      const newTemplate: FormTemplate = {
        ...imported,
        id: Math.random().toString(36).substr(2, 9),
        createdBy: userId,
        createdAt: new Date(),
        isDefault: false,
      };
      
      setTemplates(prev => [...prev, newTemplate]);
      return newTemplate.id;
    } catch (error) {
      console.error('Error importing template:', error);
      return null;
    }
  }, [setTemplates]);

  // Import multiple templates from JSON
  const importTemplates = useCallback((jsonString: string, userId: string): number => {
    try {
      const imported = JSON.parse(jsonString);
      if (!Array.isArray(imported)) {
        throw new Error('Expected array of templates');
      }
      
      let count = 0;
      imported.forEach((template: any) => {
        if (template.name && template.sections) {
          const newTemplate: FormTemplate = {
            ...template,
            id: Math.random().toString(36).substr(2, 9),
            createdBy: userId,
            createdAt: new Date(),
            isDefault: false,
          };
          setTemplates(prev => [...prev, newTemplate]);
          count++;
        }
      });
      
      return count;
    } catch (error) {
      console.error('Error importing templates:', error);
      return 0;
    }
  }, [setTemplates]);

  // Duplicate template
  const duplicateTemplate = useCallback((templateId: string, userId: string): string | null => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return null;
    
    const duplicated: FormTemplate = {
      ...template,
      id: Math.random().toString(36).substr(2, 9),
      name: `${template.name} (Kopio)`,
      createdBy: userId,
      createdAt: new Date(),
      isDefault: false,
    };
    
    setTemplates(prev => [...prev, duplicated]);
    return duplicated.id;
  }, [setTemplates]);

  return {
    templates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    getTemplateById,
    getTemplatesByCategory,
    canUserFillTemplate,
    exportTemplate,
    exportAllTemplates,
    importTemplate,
    importTemplates,
    duplicateTemplate,
  };
}

// Prescriptions hook
export function usePrescriptions() {
  const [prescriptions, setPrescriptions] = useLocalStorage<Prescription[]>('hus_prescriptions', []);

  const addPrescription = useCallback((prescription: Omit<Prescription, 'id' | 'prescribedAt'>) => {
    const newPrescription: Prescription = {
      ...prescription,
      id: Math.random().toString(36).substr(2, 9),
      prescribedAt: new Date(),
    };
    setPrescriptions(prev => [newPrescription, ...prev]);
    return newPrescription.id;
  }, [setPrescriptions]);

  const deletePrescription = useCallback((id: string) => {
    setPrescriptions(prev => prev.filter(p => p.id !== id));
  }, [setPrescriptions]);

  const getPrescriptionsByPatient = useCallback((patientName: string) => {
    return prescriptions.filter(p => p.patientName.toLowerCase() === patientName.toLowerCase());
  }, [prescriptions]);

  const searchPrescriptions = useCallback((query: string) => {
    const searchLower = query.toLowerCase();
    return prescriptions.filter(p =>
      p.patientName.toLowerCase().includes(searchLower) ||
      p.medication.toLowerCase().includes(searchLower) ||
      p.prescribedByName?.toLowerCase().includes(searchLower)
    );
  }, [prescriptions]);

  return {
    prescriptions,
    addPrescription,
    deletePrescription,
    getPrescriptionsByPatient,
    searchPrescriptions,
  };
}

// Notices/Instructions hook
export function useNotices() {
  const [notices, setNotices] = useLocalStorage<Notice[]>('hus_notices', []);

  const addNotice = useCallback((notice: Omit<Notice, 'id' | 'createdAt'>) => {
    const newNotice: Notice = {
      ...notice,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setNotices(prev => [newNotice, ...prev]);
    return newNotice.id;
  }, [setNotices]);

  const updateNotice = useCallback((id: string, updates: Partial<Notice>) => {
    setNotices(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  }, [setNotices]);

  const deleteNotice = useCallback((id: string) => {
    setNotices(prev => prev.filter(n => n.id !== id));
  }, [setNotices]);

  const getActiveNotices = useCallback((userRole?: string) => {
    const now = new Date();
    return notices.filter(n => {
      if (n.expiresAt && new Date(n.expiresAt) < now) return false;
      if (userRole && n.visibleToRoles && n.visibleToRoles.length > 0) {
        return n.visibleToRoles.includes(userRole);
      }
      return true;
    }).sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [notices]);

  return {
    notices,
    addNotice,
    updateNotice,
    deleteNotice,
    getActiveNotices,
  };
}

// Shift status hook
export function useShiftStatus() {
  const [shiftStatuses, setShiftStatuses] = useLocalStorage<ShiftStatus[]>('hus_shiftstatus', []);

  const updateShiftStatus = useCallback((status: Omit<ShiftStatus, 'updatedAt'>) => {
    const newStatus: ShiftStatus = {
      ...status,
      updatedAt: new Date(),
    };
    setShiftStatuses(prev => {
      const existing = prev.find(s => s.userId === status.userId);
      if (existing) {
        return prev.map(s => s.userId === status.userId ? newStatus : s);
      }
      return [...prev, newStatus];
    });
  }, [setShiftStatuses]);

  const getOnDutyUsers = useCallback(() => {
    return shiftStatuses.filter(s => s.isOnDuty).sort((a, b) => 
      new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime()
    );
  }, [shiftStatuses]);

  const getUserStatus = useCallback((userId: string) => {
    return shiftStatuses.find(s => s.userId === userId);
  }, [shiftStatuses]);

  return {
    shiftStatuses,
    updateShiftStatus,
    getOnDutyUsers,
    getUserStatus,
  };
}

// Approval requests hook
export function useApprovalRequests() {
  const [requests, setRequests] = useLocalStorage<ApprovalRequest[]>('hus_approvals', []);

  const addRequest = useCallback((request: Omit<ApprovalRequest, 'id' | 'requestedAt'>) => {
    const newRequest: ApprovalRequest = {
      ...request,
      id: Math.random().toString(36).substr(2, 9),
      requestedAt: new Date(),
    };
    setRequests(prev => [newRequest, ...prev]);
    return newRequest.id;
  }, [setRequests]);

  const approveRequest = useCallback((id: string, approvedBy: string, visibleTo?: string[]) => {
    setRequests(prev => prev.map(r => 
      r.id === id ? { 
        ...r, 
        status: 'approved', 
        approvedBy, 
        approvedAt: new Date(),
        visibleTo 
      } : r
    ));
  }, [setRequests]);

  const rejectRequest = useCallback((id: string, reason?: string) => {
    setRequests(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'rejected', reason } : r
    ));
  }, [setRequests]);

  const getPendingRequests = useCallback(() => {
    return requests.filter(r => r.status === 'pending');
  }, [requests]);

  const getRequestByFormId = useCallback((formId: string) => {
    return requests.find(r => r.formId === formId);
  }, [requests]);

  return {
    requests,
    addRequest,
    approveRequest,
    rejectRequest,
    getPendingRequests,
    getRequestByFormId,
  };
}

// Users hook (for JYL to manage users)
export function useUsers() {
  const [users, setUsers] = useLocalStorage<User[]>('hus_users', []);

  const addUser = useCallback((user: Omit<User, 'id'>, expiresIn?: { value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' | 'months' }) => {
    let expiresAt: Date | undefined;
    
    if (expiresIn) {
      expiresAt = new Date();
      switch (expiresIn.unit) {
        case 'minutes':
          expiresAt.setMinutes(expiresAt.getMinutes() + expiresIn.value);
          break;
        case 'hours':
          expiresAt.setHours(expiresAt.getHours() + expiresIn.value);
          break;
        case 'days':
          expiresAt.setDate(expiresAt.getDate() + expiresIn.value);
          break;
        case 'weeks':
          expiresAt.setDate(expiresAt.getDate() + expiresIn.value * 7);
          break;
        case 'months':
          expiresAt.setMonth(expiresAt.getMonth() + expiresIn.value);
          break;
      }
    }

    const newUser: User = {
      ...user,
      id: Math.random().toString(36).substr(2, 9),
      expiresAt,
    };
    setUsers(prev => [...prev, newUser]);
    return newUser.id;
  }, [setUsers]);

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(user => user.id === id ? { ...user, ...updates } : user));
  }, [setUsers]);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(user => user.id !== id));
  }, [setUsers]);

  const getActiveUsers = useCallback(() => {
    return users.filter(user => !user.expiresAt || new Date(user.expiresAt) > new Date());
  }, [users]);

  const getUserById = useCallback((id: string) => {
    return users.find(u => u.id === id);
  }, [users]);

  return {
    users,
    activeUsers: getActiveUsers(),
    addUser,
    updateUser,
    deleteUser,
    getUserById,
  };
}

// Page permissions hook - supports both roles and job titles
export function usePagePermissions() {
  const [permissions, setPermissions] = useLocalStorage<Record<string, { roles: string[]; jobTitles: string[] }>>('hus_page_permissions_v2', {
    tallennetut: { roles: ['all'], jobTitles: [] },
    uusi: { roles: ['all'], jobTitles: [] },
    arkistoidut: { roles: ['all'], jobTitles: [] },
    pohjat: { roles: ['JYL'], jobTitles: [] },
    muokkaa: { roles: ['JYL'], jobTitles: [] },
    reseptit: { roles: ['all'], jobTitles: [] },
    kayttajat: { roles: ['JYL'], jobTitles: [] },
    ohjeistukset: { roles: ['all'], jobTitles: [] },
    raportit: { roles: ['all'], jobTitles: [] },
    vuorot: { roles: ['all'], jobTitles: [] },
    potilaat: { roles: ['all'], jobTitles: [] },
    diagnoosit: { roles: ['LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'JYL'], jobTitles: [] },
    labra: { roles: ['LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'JYL'], jobTitles: [] },
    kuvantaminen: { roles: ['LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'JYL'], jobTitles: [] },
    lahetteet: { roles: ['LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'JYL'], jobTitles: [] },
    ajanvaraus: { roles: ['all'], jobTitles: [] },
    ryhmat: { roles: ['JYL'], jobTitles: [] },
    chat: { roles: ['all'], jobTitles: [] },
    muistiot: { roles: ['all'], jobTitles: [] },
    asetukset: { roles: ['JYL'], jobTitles: [] },
    lokit: { roles: ['JYL'], jobTitles: [] },
    potilasportaali: { roles: ['all'], jobTitles: [] },
  });

  const updatePermission = useCallback((page: string, roles: string[], jobTitles: string[]) => {
    setPermissions(prev => ({ ...prev, [page]: { roles, jobTitles } }));
  }, [setPermissions]);

  const canAccessPage = useCallback((page: string, userRole: string, userJobTitle: string | undefined, isJYL: boolean, isPatient: boolean) => {
    if (isJYL) return true;
    if (isPatient) return page === 'potilasportaali'; // Patients only see patient portal
    
    const perm = permissions[page];
    if (!perm) return true;
    
    // Check roles
    const roleAllowed = perm.roles.includes('all') || perm.roles.includes(userRole);
    
    // Check job titles (if any job titles are specified)
    const jobTitleAllowed = perm.jobTitles.length === 0 || 
      (userJobTitle && perm.jobTitles.includes(userJobTitle));
    
    // If both roles and job titles are specified, user must match at least one
    if (perm.roles.length > 0 && perm.jobTitles.length > 0) {
      return roleAllowed || jobTitleAllowed;
    }
    
    // Otherwise just check what's specified
    if (perm.jobTitles.length > 0) {
      return jobTitleAllowed;
    }
    
    return roleAllowed;
  }, [permissions]);

  const getPagesForJobTitle = useCallback((jobTitle: string) => {
    return Object.entries(permissions)
      .filter(([_, perm]) => perm.jobTitles.includes(jobTitle) || perm.jobTitles.length === 0)
      .map(([page, _]) => page);
  }, [permissions]);

  return {
    permissions,
    updatePermission,
    canAccessPage,
    getPagesForJobTitle,
  };
}

// Patient registry hook
export function usePatients() {
  const [patients, setPatients] = useLocalStorage<Patient[]>('hus_patients', []);

  const addPatient = useCallback((patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'age'>) => {
    const birthDate = new Date(patient.birthDate);
    const age = Math.floor((new Date().getTime() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    
    const newPatient: Patient = {
      ...patient,
      id: Math.random().toString(36).substr(2, 9),
      age,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setPatients(prev => [...prev, newPatient]);
    return newPatient.id;
  }, [setPatients]);

  const updatePatient = useCallback((id: string, updates: Partial<Patient>) => {
    setPatients(prev => prev.map(p => {
      if (p.id !== id) return p;
      const updated = { ...p, ...updates, updatedAt: new Date() };
      if (updates.birthDate) {
        const birthDate = new Date(updates.birthDate);
        updated.age = Math.floor((new Date().getTime() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      }
      return updated;
    }));
  }, [setPatients]);

  const deletePatient = useCallback((id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
  }, [setPatients]);

  const getPatientById = useCallback((id: string) => {
    return patients.find(p => p.id === id);
  }, [patients]);

  const searchPatients = useCallback((query: string) => {
    const searchLower = query.toLowerCase();
    return patients.filter(p =>
      p.firstName.toLowerCase().includes(searchLower) ||
      p.lastName.toLowerCase().includes(searchLower) ||
      (p.occupation?.toLowerCase().includes(searchLower) ?? false)
    );
  }, [patients]);

  const getActivePatients = useCallback(() => {
    return patients.filter(p => p.status === 'active');
  }, [patients]);

  return {
    patients,
    addPatient,
    updatePatient,
    deletePatient,
    getPatientById,
    searchPatients,
    getActivePatients,
  };
}

// Pre-made diagnosis categories with ICD-10 codes
const DEFAULT_DIAGNOSIS_CATEGORIES: DiagnosisCategory[] = [
  // Sydänsairaudet (I00-I99)
  { id: 'cat-i10', code: 'I10', name: 'Essentiaalinen hypertensio', description: 'Korkea verenpaine', commonSymptoms: ['Päänsärky', 'Huimaus', 'Rintakipu'], typicalTreatments: ['Verenpainelääkitys', 'Elintapamuutokset'], isActive: true },
  { id: 'cat-i25', code: 'I25', name: 'Sepelvaltimotauti', description: 'Sydänvaiva', commonSymptoms: ['Rintakipu', 'Hengenahdistus', 'Väsymys'], typicalTreatments: ['Verenohennuslääkitys', 'Statiinit'], isActive: true },
  { id: 'cat-i48', code: 'I48', name: 'Eteisvärinä', description: 'Sydämen rytmihäiriö', commonSymptoms: ['Sydämentykytys', 'Huimaus', 'Hengenahdistus'], typicalTreatments: ['Antikoagulantit', 'Rytmihäiriölääkitys'], isActive: true },
  
  // Diabetes (E10-E14)
  { id: 'cat-e10', code: 'E10', name: 'Insuliiniriippuvainen diabetes', description: 'Tyypin 1 diabetes', commonSymptoms: ['Jano', 'Tiheä virtsaaminen', 'Väsymys', 'Painonpudotus'], typicalTreatments: ['Insuliinihoito', 'Verensokerinseuranta'], isActive: true },
  { id: 'cat-e11', code: 'E11', name: 'Insuliinista riippumaton diabetes', description: 'Tyypin 2 diabetes', commonSymptoms: ['Väsymys', 'Näön hämärtyminen', 'Haavojen hitaus parantua'], typicalTreatments: ['Metformiini', 'Elintapamuutokset'], isActive: true },
  
  // Hengityselimet (J00-J99)
  { id: 'cat-j45', code: 'J45', name: 'Astma', description: 'Keuhkoastma', commonSymptoms: ['Yskä', 'Hengenahdistus', 'Rintakireys', 'Vinkuna'], typicalTreatments: ['Inhalaatiolääkitys', 'Kortisoni'], isActive: true },
  { id: 'cat-j44', code: 'J44', name: 'Keuhkoahtaumatauti', description: 'COPD', commonSymptoms: ['Hengenahdistus', 'Yskä', 'Limaisuus'], typicalTreatments: ['Bronkodilataattorit', 'Happihoito'], isActive: true },
  { id: 'cat-j06', code: 'J06', name: 'Ylähengitystieinfektio', description: 'Flunssa', commonSymptoms: ['Nuha', 'Kurkkukipu', 'Yskä', 'Kuume'], typicalTreatments: ['Lepo', 'Nesteytys', 'Särkylääkkeet'], isActive: true },
  
  // Iho (L00-L99)
  { id: 'cat-l20', code: 'L20', name: 'Atooppinen ihottuma', description: 'Ekseema', commonSymptoms: ['Kutina', 'Ihon kuivuus', 'Punaisuus'], typicalTreatments: ['Kortisonivoiteet', 'Kosteuttajat'], isActive: true },
  { id: 'cat-l40', code: 'L40', name: 'Psoriaasi', description: 'Ihosairaus', commonSymptoms: ['Paksut hilseilevät läiskät', 'Kutina'], typicalTreatments: ['Paikallishoito', 'Valohoito', 'Biologiset lääkkeet'], isActive: true },
  
  // Mielenterveys (F00-F99)
  { id: 'cat-f32', code: 'F32', name: 'Masennusjakso', description: 'Masennus', commonSymptoms: ['Alakuloisuus', 'Unihäiriöt', 'Väsymys', 'Mielenkiinnon puute'], typicalTreatments: ['Psykoterapia', 'Antidepressantit'], isActive: true },
  { id: 'cat-f41', code: 'F41', name: 'Sekamuotoinen ahdistuneisuus- ja masennusneuroosi', description: 'Ahdistuneisuus', commonSymptoms: ['Huolestuneisuus', 'Hermostuneisuus', 'Unihäiriöt'], typicalTreatments: ['Terapia', 'Ahdistuslääkkeet'], isActive: true },
  { id: 'cat-f43', code: 'F43', name: 'Reaktio vaikeaan stressiin', description: 'Stressi', commonSymptoms: ['Väsymys', 'Keskittymisvaikeudet', 'Unihäiriöt'], typicalTreatments: ['Terapia', 'Stressinhallinta'], isActive: true },
  
  // Hermosto (G00-G99)
  { id: 'cat-g43', code: 'G43', name: 'Migreeni', description: 'Päänsärky', commonSymptoms: ['Pulsivoiva päänsärky', 'Pahoinvointi', 'Valonarkuus'], typicalTreatments: ['Kipulääkkeet', 'Migreenilääkitys'], isActive: true },
  { id: 'cat-g56', code: 'G56', name: 'Niskan hermojuuren oireyhtymä', description: 'Niskakipu', commonSymptoms: ['Niskakipu', 'Käsikipu', 'Puutuminen'], typicalTreatments: ['Fysioterapia', 'Kipulääkkeet'], isActive: true },
  
  // Tuki- ja liikuntaelimistö (M00-M99)
  { id: 'cat-m16', code: 'M16', name: 'Lonkan nivelrikko', description: 'Nivelrikko', commonSymptoms: ['Kipu', 'Jäykkyys', 'Liikkuvuuden väheneminen'], typicalTreatments: ['Kipulääkkeet', 'Fysioterapia', 'Nivelkorvaus'], isActive: true },
  { id: 'cat-m17', code: 'M17', name: 'Polven nivelrikko', description: 'Nivelrikko', commonSymptoms: ['Kipu', 'Turvotus', 'Jäykkyys'], typicalTreatments: ['Kipulääkkeet', 'Fysioterapia'], isActive: true },
  { id: 'cat-m54', code: 'M54', name: 'Selkäkipu', description: 'Selkäsärky', commonSymptoms: ['Selkäkipu', 'Liikkuvuuden rajoitus'], typicalTreatments: ['Kipulääkkeet', 'Fysioterapia'], isActive: true },
  
  // Veritaudit (D50-D89)
  { id: 'cat-d50', code: 'D50', name: 'Rautapuutosoanemia', description: 'Anemia', commonSymptoms: ['Väsymys', 'Kalpeus', 'Hengenahdistus'], typicalTreatments: ['Rautalisä'], isActive: true },
  
  // Kilpirauhanen (E00-E07)
  { id: 'cat-e03', code: 'E03', name: 'Kilpirauhasen vajaatoiminta', description: 'Hypotyreoosi', commonSymptoms: ['Väsymys', 'Painonnousu', 'Kylmyys'], typicalTreatments: ['Kilpirauhashormoni'], isActive: true },
  { id: 'cat-e05', code: 'E05', name: 'Kilpirauhasen liikatoiminta', description: 'Hypertyreoosi', commonSymptoms: ['Painonpudotus', 'Hermostuneisuus', 'Hikoilu'], typicalTreatments: ['Kilpirauhaslääkitys'], isActive: true },
  
  // Infektiot (A00-B99)
  { id: 'cat-a09', code: 'A09', name: 'Ripuli ja oksentelu', description: 'Vatsatauti', commonSymptoms: ['Ripuli', 'Oksentelu', 'Vatsakipu'], typicalTreatments: ['Nesteytys', 'Lepo'], isActive: true },
  { id: 'cat-b34', code: 'B34', name: 'Virusinfektio', description: 'Virus', commonSymptoms: ['Kuume', 'Yskä', 'Väsymys'], typicalTreatments: ['Oireenmukainen hoito'], isActive: true },
];

// Diagnoses hook
export function useDiagnoses() {
  const [diagnoses, setDiagnoses] = useLocalStorage<Diagnosis[]>('hus_diagnoses', []);
  const [categories, setCategories] = useLocalStorage<DiagnosisCategory[]>('hus_diagnosis_categories', DEFAULT_DIAGNOSIS_CATEGORIES);

  const addDiagnosis = useCallback((diagnosis: Omit<Diagnosis, 'id' | 'diagnosedAt'>) => {
    const newDiagnosis: Diagnosis = {
      ...diagnosis,
      id: Math.random().toString(36).substr(2, 9),
      diagnosedAt: new Date(),
    };
    setDiagnoses(prev => [newDiagnosis, ...prev]);
    return newDiagnosis.id;
  }, [setDiagnoses]);

  const deleteDiagnosis = useCallback((id: string) => {
    setDiagnoses(prev => prev.filter(d => d.id !== id));
  }, [setDiagnoses]);

  const getDiagnosesByPatient = useCallback((patientId: string) => {
    return diagnoses.filter(d => d.patientId === patientId).sort((a, b) => 
      new Date(b.diagnosedAt).getTime() - new Date(a.diagnosedAt).getTime()
    );
  }, [diagnoses]);

  const getPrimaryDiagnosis = useCallback((patientId: string) => {
    return diagnoses.find(d => d.patientId === patientId && d.isPrimary);
  }, [diagnoses]);

  // Category management
  const addCategory = useCallback((category: Omit<DiagnosisCategory, 'id'>) => {
    const newCategory: DiagnosisCategory = {
      ...category,
      id: Math.random().toString(36).substr(2, 9),
    };
    setCategories(prev => [...prev, newCategory]);
    return newCategory.id;
  }, [setCategories]);

  const updateCategory = useCallback((id: string, updates: Partial<DiagnosisCategory>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, [setCategories]);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  }, [setCategories]);

  const getCategoryById = useCallback((id: string) => {
    return categories.find(c => c.id === id);
  }, [categories]);

  const searchCategories = useCallback((query: string) => {
    const searchLower = query.toLowerCase();
    return categories.filter(c =>
      c.name.toLowerCase().includes(searchLower) ||
      c.code.toLowerCase().includes(searchLower) ||
      c.description?.toLowerCase().includes(searchLower)
    );
  }, [categories]);

  return {
    diagnoses,
    categories,
    addDiagnosis,
    deleteDiagnosis,
    getDiagnosesByPatient,
    getPrimaryDiagnosis,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    searchCategories,
  };
}

// Treatments hook
export function useTreatments() {
  const [treatments, setTreatments] = useLocalStorage<Treatment[]>('hus_treatments', []);

  const addTreatment = useCallback((treatment: Omit<Treatment, 'id' | 'performedAt'>) => {
    const newTreatment: Treatment = {
      ...treatment,
      id: Math.random().toString(36).substr(2, 9),
      performedAt: new Date(),
    };
    setTreatments(prev => [newTreatment, ...prev]);
    return newTreatment.id;
  }, [setTreatments]);

  const deleteTreatment = useCallback((id: string) => {
    setTreatments(prev => prev.filter(t => t.id !== id));
  }, [setTreatments]);

  const getTreatmentsByPatient = useCallback((patientId: string) => {
    return treatments.filter(t => t.patientId === patientId).sort((a, b) => 
      new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime()
    );
  }, [treatments]);

  return {
    treatments,
    addTreatment,
    deleteTreatment,
    getTreatmentsByPatient,
  };
}

// Examinations hook
export function useExaminations() {
  const [examinations, setExaminations] = useLocalStorage<Examination[]>('hus_examinations', []);

  const addExamination = useCallback((examination: Omit<Examination, 'id' | 'performedAt'>) => {
    const newExamination: Examination = {
      ...examination,
      id: Math.random().toString(36).substr(2, 9),
      performedAt: new Date(),
    };
    setExaminations(prev => [newExamination, ...prev]);
    return newExamination.id;
  }, [setExaminations]);

  const deleteExamination = useCallback((id: string) => {
    setExaminations(prev => prev.filter(e => e.id !== id));
  }, [setExaminations]);

  const getExaminationsByPatient = useCallback((patientId: string) => {
    return examinations.filter(e => e.patientId === patientId).sort((a, b) => 
      new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime()
    );
  }, [examinations]);

  return {
    examinations,
    addExamination,
    deleteExamination,
    getExaminationsByPatient,
  };
}

// Lab values hook
export function useLabValues() {
  const [labValues, setLabValues] = useLocalStorage<LabValue[]>('hus_labvalues', []);

  const addLabValue = useCallback((labValue: Omit<LabValue, 'id'>) => {
    const newLabValue: LabValue = {
      ...labValue,
      id: Math.random().toString(36).substr(2, 9),
    };
    setLabValues(prev => [newLabValue, ...prev]);
    return newLabValue.id;
  }, [setLabValues]);

  const deleteLabValue = useCallback((id: string) => {
    setLabValues(prev => prev.filter(l => l.id !== id));
  }, [setLabValues]);

  const getLabValuesByPatient = useCallback((patientId: string) => {
    return labValues.filter(l => l.patientId === patientId).sort((a, b) => 
      new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime()
    );
  }, [labValues]);

  return {
    labValues,
    addLabValue,
    deleteLabValue,
    getLabValuesByPatient,
  };
}

// Diseases hook
export function useDiseases() {
  const [diseases, setDiseases] = useLocalStorage<Disease[]>('hus_diseases', []);

  const addDisease = useCallback((disease: Omit<Disease, 'id'>) => {
    const newDisease: Disease = {
      ...disease,
      id: Math.random().toString(36).substr(2, 9),
    };
    setDiseases(prev => [newDisease, ...prev]);
    return newDisease.id;
  }, [setDiseases]);

  const updateDisease = useCallback((id: string, updates: Partial<Disease>) => {
    setDiseases(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
  }, [setDiseases]);

  const deleteDisease = useCallback((id: string) => {
    setDiseases(prev => prev.filter(d => d.id !== id));
  }, [setDiseases]);

  const getDiseasesByPatient = useCallback((patientId: string) => {
    return diseases.filter(d => d.patientId === patientId);
  }, [diseases]);

  const getActiveDiseases = useCallback((patientId: string) => {
    return diseases.filter(d => d.patientId === patientId && d.isActive);
  }, [diseases]);

  return {
    diseases,
    addDisease,
    updateDisease,
    deleteDisease,
    getDiseasesByPatient,
    getActiveDiseases,
  };
}

// Audit log hook
export function useAuditLogs() {
  const [logs, setLogs] = useLocalStorage<AuditLog[]>('hus_auditlogs', []);

  const addLog = useCallback((log: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
    };
    setLogs(prev => [newLog, ...prev].slice(0, 10000)); // Keep last 10000 logs
    return newLog.id;
  }, [setLogs]);

  const getLogsByUser = useCallback((userId: string) => {
    return logs.filter(l => l.userId === userId);
  }, [logs]);

  const getLogsByAction = useCallback((action: string) => {
    return logs.filter(l => l.action === action);
  }, [logs]);

  const getLogsByDateRange = useCallback((start: Date, end: Date) => {
    return logs.filter(l => {
      const ts = new Date(l.timestamp);
      return ts >= start && ts <= end;
    });
  }, [logs]);

  const searchLogs = useCallback((query: string) => {
    const searchLower = query.toLowerCase();
    return logs.filter(l =>
      l.userName.toLowerCase().includes(searchLower) ||
      l.action.toLowerCase().includes(searchLower) ||
      (l.targetName?.toLowerCase().includes(searchLower) ?? false) ||
      (l.details?.toLowerCase().includes(searchLower) ?? false)
    );
  }, [logs]);

  const clearOldLogs = useCallback((daysToKeep: number) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysToKeep);
    setLogs(prev => prev.filter(l => new Date(l.timestamp) > cutoff));
  }, [setLogs]);

  return {
    logs,
    addLog,
    getLogsByUser,
    getLogsByAction,
    getLogsByDateRange,
    searchLogs,
    clearOldLogs,
  };
}

// Notifications hook
export function useNotifications() {
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('hus_notifications', []);

  const sendNotification = useCallback((notification: Omit<Notification, 'id' | 'sentAt' | 'isRead'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      sentAt: new Date(),
      isRead: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
    return newNotification.id;
  }, [setNotifications]);

  const markAsRead = useCallback((id: string, userId: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { 
        ...n, 
        isRead: true,
        readBy: [...(n.readBy || []), userId]
      } : n
    ));
  }, [setNotifications]);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, [setNotifications]);

  const getNotificationsForUser = useCallback((userId: string, userRole: string, jobTitleId?: string) => {
    const now = new Date();
    return notifications.filter(n => {
      if (n.expiresAt && new Date(n.expiresAt) < now) return false;
      if (n.targetUsers?.includes(userId)) return true;
      if (n.targetRoles?.includes(userRole)) return true;
      if (jobTitleId && n.targetJobTitles?.includes(jobTitleId)) return true;
      return !n.targetUsers && !n.targetRoles && !n.targetJobTitles;
    }).sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
  }, [notifications]);

  const getUnreadCount = useCallback((userId: string, userRole: string, jobTitleId?: string) => {
    return getNotificationsForUser(userId, userRole, jobTitleId).filter(n => 
      !(n.readBy?.includes(userId))
    ).length;
  }, [getNotificationsForUser]);

  return {
    notifications,
    sendNotification,
    markAsRead,
    deleteNotification,
    getNotificationsForUser,
    getUnreadCount,
  };
}

// Chat hook
export function useChat() {
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>('hus_chat', []);

  const sendMessage = useCallback((message: Omit<ChatMessage, 'id' | 'sentAt' | 'isEdited'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Math.random().toString(36).substr(2, 9),
      sentAt: new Date(),
      isEdited: false,
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage.id;
  }, [setMessages]);

  const editMessage = useCallback((id: string, newContent: string) => {
    setMessages(prev => prev.map(m => 
      m.id === id ? { ...m, content: newContent, isEdited: true, editedAt: new Date() } : m
    ));
  }, [setMessages]);

  const deleteMessage = useCallback((id: string) => {
    setMessages(prev => prev.filter(m => m.id !== id));
  }, [setMessages]);

  const getRecentMessages = useCallback((count: number = 50) => {
    return messages.slice(-count);
  }, [messages]);

  return {
    messages,
    sendMessage,
    editMessage,
    deleteMessage,
    getRecentMessages,
  };
}

// Shared notes hook
export function useSharedNotes() {
  const [notes, setNotes] = useLocalStorage<SharedNote[]>('hus_sharednotes', []);

  const addNote = useCallback((note: Omit<SharedNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: SharedNote = {
      ...note,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes(prev => [newNote, ...prev]);
    return newNote.id;
  }, [setNotes]);

  const updateNote = useCallback((id: string, updates: Partial<SharedNote>, updatedBy: string, updatedByName: string) => {
    setNotes(prev => prev.map(n => 
      n.id === id ? { 
        ...n, 
        ...updates, 
        updatedAt: new Date(),
        updatedBy,
        updatedByName
      } : n
    ));
  }, [setNotes]);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, [setNotes]);

  const getVisibleNotes = useCallback((userRole: string, isJYL: boolean) => {
    if (isJYL) return notes;
    return notes.filter(n => 
      !n.visibleToRoles || n.visibleToRoles.length === 0 || n.visibleToRoles.includes(userRole)
    );
  }, [notes]);

  const getPinnedNotes = useCallback((userRole: string, isJYL: boolean) => {
    return getVisibleNotes(userRole, isJYL).filter(n => n.isPinned);
  }, [getVisibleNotes]);

  return {
    notes,
    addNote,
    updateNote,
    deleteNote,
    getVisibleNotes,
    getPinnedNotes,
  };
}

// Settings hook
export function useSettings() {
  const [settings, setSettings] = useLocalStorage<SystemSettings>('hus_settings', {
    appearance: {
      primaryColor: '#0066b3',
    },
    features: {
      enableChat: true,
      enableNotifications: true,
      enableAuditLog: true,
      enablePatientRegistry: true,
      enablePrescriptions: true,
      enableShiftTracking: true,
      enableConfidentialMode: true,
    },
    permissions: {
      whoCanViewPatients: ['all'],
      whoCanCreatePatients: ['LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'JYL'],
      whoCanEditPatients: ['LÄÄKÄRI', 'ERIKOISLÄÄKÄRI', 'JYL'],
      whoCanDeletePatients: ['JYL'],
      whoCanViewLogs: ['JYL'],
      whoCanExportPdf: ['all'],
      whoCanSendNotifications: ['JYL', 'ERIKOISLÄÄKÄRI'],
    },
    security: {
      requirePasswordForPdf: false,
      requireReasonForPdf: true,
      sessionTimeoutMinutes: 60,
    },
  });

  const updateSettings = useCallback((updates: Partial<SystemSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, [setSettings]);

  const updateAppearance = useCallback((appearance: Partial<SystemSettings['appearance']>) => {
    setSettings(prev => ({ ...prev, appearance: { ...prev.appearance, ...appearance } }));
  }, [setSettings]);

  const updateFeatures = useCallback((features: Partial<SystemSettings['features']>) => {
    setSettings(prev => ({ ...prev, features: { ...prev.features, ...features } }));
  }, [setSettings]);

  const updatePermissions = useCallback((permissions: Partial<SystemSettings['permissions']>) => {
    setSettings(prev => ({ ...prev, permissions: { ...prev.permissions, ...permissions } }));
  }, [setSettings]);

  const updateSecurity = useCallback((security: Partial<SystemSettings['security']>) => {
    setSettings(prev => ({ ...prev, security: { ...prev.security, ...security } }));
  }, [setSettings]);

  return {
    settings,
    updateSettings,
    updateAppearance,
    updateFeatures,
    updatePermissions,
    updateSecurity,
  };
}

// Custom status hook
export function useCustomStatus() {
  const [statuses, setStatuses] = useLocalStorage<CustomStatus[]>('hus_customstatus', []);

  const updateStatus = useCallback((status: Omit<CustomStatus, 'id' | 'updatedAt'>) => {
    const newStatus: CustomStatus = {
      ...status,
      id: Math.random().toString(36).substr(2, 9),
      updatedAt: new Date(),
    };
    setStatuses(prev => {
      const existing = prev.find(s => s.userId === status.userId);
      if (existing) {
        return prev.map(s => s.userId === status.userId ? { ...newStatus, id: existing.id } : s);
      }
      return [...prev, newStatus];
    });
  }, [setStatuses]);

  const getUserStatus = useCallback((userId: string) => {
    return statuses.find(s => s.userId === userId);
  }, [statuses]);

  const getAllVisibleStatuses = useCallback(() => {
    return statuses.filter(s => s.visibleToAll);
  }, [statuses]);

  const clearStatus = useCallback((userId: string) => {
    setStatuses(prev => prev.filter(s => s.userId !== userId));
  }, [setStatuses]);

  return {
    statuses,
    updateStatus,
    getUserStatus,
    getAllVisibleStatuses,
    clearStatus,
  };
}

// Work shifts hook
export function useWorkShifts() {
  const [shifts, setShifts] = useLocalStorage<WorkShift[]>('hus_workshifts', []);

  const startShift = useCallback((userId: string, userName: string, location?: string, notes?: string) => {
    // End any active shift first
    setShifts(prev => prev.map(s => 
      s.userId === userId && s.isActive 
        ? { ...s, isActive: false, endedAt: new Date() } 
        : s
    ));
    
    const newShift: WorkShift = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      userName,
      startedAt: new Date(),
      breakMinutes: 0,
      location,
      notes,
      isActive: true,
    };
    setShifts(prev => [newShift, ...prev]);
    return newShift.id;
  }, [setShifts]);

  const endShift = useCallback((shiftId: string, breakMinutes: number = 0) => {
    const endedAt = new Date();
    setShifts(prev => prev.map(s => {
      if (s.id !== shiftId) return s;
      const startedAt = new Date(s.startedAt);
      const totalMs = endedAt.getTime() - startedAt.getTime() - (breakMinutes * 60 * 1000);
      const totalHours = Math.round((totalMs / (1000 * 60 * 60)) * 100) / 100;
      return {
        ...s,
        endedAt,
        breakMinutes,
        totalHours: Math.max(0, totalHours),
        isActive: false,
      };
    }));
  }, [setShifts]);

  const getActiveShift = useCallback((userId: string) => {
    return shifts.find(s => s.userId === userId && s.isActive);
  }, [shifts]);

  const getUserShifts = useCallback((userId: string, startDate?: Date, endDate?: Date) => {
    let userShifts = shifts.filter(s => s.userId === userId);
    if (startDate) {
      userShifts = userShifts.filter(s => new Date(s.startedAt) >= startDate);
    }
    if (endDate) {
      userShifts = userShifts.filter(s => new Date(s.startedAt) <= endDate);
    }
    return userShifts.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  }, [shifts]);

  const getTotalHoursForPeriod = useCallback((userId: string, startDate: Date, endDate: Date) => {
    const periodShifts = getUserShifts(userId, startDate, endDate);
    return periodShifts.reduce((total, shift) => total + (shift.totalHours || 0), 0);
  }, [getUserShifts]);

  const getAllActiveShifts = useCallback(() => {
    return shifts.filter(s => s.isActive);
  }, [shifts]);

  const addBreakToShift = useCallback((shiftId: string, minutes: number) => {
    setShifts(prev => prev.map(s => 
      s.id === shiftId ? { ...s, breakMinutes: s.breakMinutes + minutes } : s
    ));
  }, [setShifts]);

  return {
    shifts,
    startShift,
    endShift,
    getActiveShift,
    getUserShifts,
    getTotalHoursForPeriod,
    getAllActiveShifts,
    addBreakToShift,
  };
}

// Single patient accounts hook
export function useSinglePatientAccounts() {
  const [accounts, setAccounts] = useLocalStorage<SinglePatientAccount[]>('hus_singlepatient_accounts', []);

  const createAccount = useCallback((account: Omit<SinglePatientAccount, 'id' | 'createdAt'>) => {
    const newAccount: SinglePatientAccount = {
      ...account,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setAccounts(prev => [...prev, newAccount]);
    return newAccount.id;
  }, [setAccounts]);

  const deleteAccount = useCallback((id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  }, [setAccounts]);

  const getAccountByUsername = useCallback((username: string) => {
    return accounts.find(a => a.username === username);
  }, [accounts]);

  const getAccountsByPatient = useCallback((patientId: string) => {
    return accounts.filter(a => a.patientId === patientId);
  }, [accounts]);

  const isAccountValid = useCallback((account: SinglePatientAccount) => {
    if (!account.expiresAt) return true;
    return new Date(account.expiresAt) > new Date();
  }, []);

  return {
    accounts,
    createAccount,
    deleteAccount,
    getAccountByUsername,
    getAccountsByPatient,
    isAccountValid,
  };
}

// Patient Portal Access hook
export function usePatientPortal() {
  const [accessCodes, setAccessCodes] = useLocalStorage<PatientPortalAccess[]>('hus_patient_portal', []);

  const createAccess = useCallback((access: Omit<PatientPortalAccess, 'id' | 'accessCode' | 'createdAt'>) => {
    const accessCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    const newAccess: PatientPortalAccess = {
      ...access,
      id: Math.random().toString(36).substr(2, 9),
      accessCode,
      createdAt: new Date(),
    };
    setAccessCodes(prev => [...prev, newAccess]);
    return { id: newAccess.id, accessCode };
  }, [setAccessCodes]);

  const revokeAccess = useCallback((id: string) => {
    setAccessCodes(prev => prev.filter(a => a.id !== id));
  }, [setAccessCodes]);

  const getAccessByCode = useCallback((code: string) => {
    return accessCodes.find(a => a.accessCode === code);
  }, [accessCodes]);

  const getAccessByPatient = useCallback((patientId: string) => {
    return accessCodes.filter(a => a.patientId === patientId);
  }, [accessCodes]);

  const isAccessValid = useCallback((access: PatientPortalAccess) => {
    return new Date(access.expiresAt) > new Date();
  }, []);

  return {
    accessCodes,
    createAccess,
    revokeAccess,
    getAccessByCode,
    getAccessByPatient,
    isAccessValid,
  };
}

// Patient Accounts hook - for patient login credentials
export function usePatientAccounts() {
  const [accounts, setAccounts] = useLocalStorage<PatientAccount[]>('hus_patient_accounts', []);

  const createAccount = useCallback((account: Omit<PatientAccount, 'id' | 'createdAt'>) => {
    const newAccount: PatientAccount = {
      ...account,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setAccounts(prev => [...prev, newAccount]);
    return newAccount.id;
  }, [setAccounts]);

  const updateAccount = useCallback((id: string, updates: Partial<PatientAccount>) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  }, [setAccounts]);

  const deleteAccount = useCallback((id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  }, [setAccounts]);

  const getAccountByUsername = useCallback((username: string) => {
    return accounts.find(a => a.username === username && a.isActive);
  }, [accounts]);

  const getAccountByPatientId = useCallback((patientId: string) => {
    return accounts.filter(a => a.patientId === patientId);
  }, [accounts]);

  const validateLogin = useCallback((username: string, password: string) => {
    const account = accounts.find(a => a.username === username && a.password === password && a.isActive);
    if (!account) return null;
    if (account.expiresAt && new Date(account.expiresAt) < new Date()) return null;
    return account;
  }, [accounts]);

  return {
    accounts,
    createAccount,
    updateAccount,
    deleteAccount,
    getAccountByUsername,
    getAccountByPatientId,
    validateLogin,
  };
}

// Patient Documents hook
export function usePatientDocuments() {
  const [documents, setDocuments] = useLocalStorage<PatientDocument[]>('hus_patient_documents', []);

  const addDocument = useCallback((doc: Omit<PatientDocument, 'id' | 'uploadedAt'>) => {
    const newDoc: PatientDocument = {
      ...doc,
      id: Math.random().toString(36).substr(2, 9),
      uploadedAt: new Date(),
    };
    setDocuments(prev => [newDoc, ...prev]);
    return newDoc.id;
  }, [setDocuments]);

  const updateDocument = useCallback((id: string, updates: Partial<PatientDocument>) => {
    setDocuments(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
  }, [setDocuments]);

  const deleteDocument = useCallback((id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  }, [setDocuments]);

  const getDocumentsByPatient = useCallback((patientId: string, visibleOnly = false) => {
    let docs = documents.filter(d => d.patientId === patientId);
    if (visibleOnly) {
      docs = docs.filter(d => d.isVisibleToPatient);
    }
    return docs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }, [documents]);

  const getDocumentsByType = useCallback((patientId: string, type: PatientDocument['type']) => {
    return documents.filter(d => d.patientId === patientId && d.type === type && d.isVisibleToPatient)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }, [documents]);

  return {
    documents,
    addDocument,
    updateDocument,
    deleteDocument,
    getDocumentsByPatient,
    getDocumentsByType,
  };
}

// Patient Questions hook
export function usePatientQuestions() {
  const [questions, setQuestions] = useLocalStorage<PatientQuestion[]>('hus_patient_questions', []);

  const askQuestion = useCallback((question: Omit<PatientQuestion, 'id' | 'askedAt' | 'status'>) => {
    const newQuestion: PatientQuestion = {
      ...question,
      id: Math.random().toString(36).substr(2, 9),
      askedAt: new Date(),
      status: 'pending',
    };
    setQuestions(prev => [newQuestion, ...prev]);
    return newQuestion.id;
  }, [setQuestions]);

  const answerQuestion = useCallback((id: string, answer: string, answeredBy: string, answeredByName: string) => {
    setQuestions(prev => prev.map(q => q.id === id ? {
      ...q,
      answer,
      answeredBy,
      answeredByName,
      answeredAt: new Date(),
      status: 'answered',
    } : q));
  }, [setQuestions]);

  const closeQuestion = useCallback((id: string) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, status: 'closed' } : q));
  }, [setQuestions]);

  const getQuestionsByPatient = useCallback((patientId: string) => {
    return questions.filter(q => q.patientId === patientId)
      .sort((a, b) => new Date(b.askedAt).getTime() - new Date(a.askedAt).getTime());
  }, [questions]);

  const getPendingQuestions = useCallback(() => {
    return questions.filter(q => q.status === 'pending')
      .sort((a, b) => new Date(a.askedAt).getTime() - new Date(b.askedAt).getTime());
  }, [questions]);

  const getPublicQuestions = useCallback(() => {
    return questions.filter(q => q.isPublic && q.status === 'answered')
      .sort((a, b) => new Date(b.answeredAt!).getTime() - new Date(a.answeredAt!).getTime());
  }, [questions]);

  return {
    questions,
    askQuestion,
    answerQuestion,
    closeQuestion,
    getQuestionsByPatient,
    getPendingQuestions,
    getPublicQuestions,
  };
}

// Patient Health Tracker hook
export function usePatientHealthTracker() {
  const [entries, setEntries] = useLocalStorage<PatientHealthTracker[]>('hus_patient_health_tracker', []);

  const addEntry = useCallback((entry: Omit<PatientHealthTracker, 'id' | 'recordedAt'>) => {
    const newEntry: PatientHealthTracker = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9),
      recordedAt: new Date(),
    };
    setEntries(prev => [newEntry, ...prev]);
    return newEntry.id;
  }, [setEntries]);

  const updateEntry = useCallback((id: string, updates: Partial<PatientHealthTracker>) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  }, [setEntries]);

  const deleteEntry = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  }, [setEntries]);

  const getEntriesByPatient = useCallback((patientId: string, type?: PatientHealthTracker['type']) => {
    let patientEntries = entries.filter(e => e.patientId === patientId);
    if (type) {
      patientEntries = patientEntries.filter(e => e.type === type);
    }
    return patientEntries.sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
  }, [entries]);

  const getSharedEntries = useCallback((patientId: string) => {
    return entries.filter(e => e.patientId === patientId && e.isSharedWithDoctor)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
  }, [entries]);

  const getLatestEntry = useCallback((patientId: string, type: PatientHealthTracker['type']) => {
    return entries
      .filter(e => e.patientId === patientId && e.type === type)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())[0];
  }, [entries]);

  return {
    entries,
    addEntry,
    updateEntry,
    deleteEntry,
    getEntriesByPatient,
    getSharedEntries,
    getLatestEntry,
  };
}

// Patient Reminders hook
export function usePatientReminders() {
  const [reminders, setReminders] = useLocalStorage<PatientReminder[]>('hus_patient_reminders', []);

  const createReminder = useCallback((reminder: Omit<PatientReminder, 'id' | 'createdAt' | 'isCompleted'>) => {
    const newReminder: PatientReminder = {
      ...reminder,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      isCompleted: false,
    };
    setReminders(prev => [newReminder, ...prev]);
    return newReminder.id;
  }, [setReminders]);

  const completeReminder = useCallback((id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, isCompleted: true, completedAt: new Date() } : r));
  }, [setReminders]);

  const deleteReminder = useCallback((id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  }, [setReminders]);

  const getRemindersByPatient = useCallback((patientId: string, includeCompleted = false) => {
    let patientReminders = reminders.filter(r => r.patientId === patientId);
    if (!includeCompleted) {
      patientReminders = patientReminders.filter(r => !r.isCompleted);
    }
    return patientReminders.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [reminders]);

  const getUpcomingReminders = useCallback((patientId: string, days: number = 7) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + days);
    return reminders.filter(r => 
      r.patientId === patientId && 
      !r.isCompleted && 
      new Date(r.scheduledAt) <= cutoff
    ).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [reminders]);

  return {
    reminders,
    createReminder,
    completeReminder,
    deleteReminder,
    getRemindersByPatient,
    getUpcomingReminders,
  };
}

// Lab Orders hook
export function useLabOrders() {
  const [orders, setOrders] = useLocalStorage<LabOrder[]>('hus_lab_orders', []);

  const createOrder = useCallback((order: Omit<LabOrder, 'id' | 'orderedAt'>) => {
    const newOrder: LabOrder = {
      ...order,
      id: Math.random().toString(36).substr(2, 9),
      orderedAt: new Date(),
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder.id;
  }, [setOrders]);

  const updateOrder = useCallback((id: string, updates: Partial<LabOrder>) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  }, [setOrders]);

  const completeOrder = useCallback((id: string, results: string) => {
    setOrders(prev => prev.map(o => 
      o.id === id ? { ...o, status: 'completed' as const, completedAt: new Date(), results } : o
    ));
  }, [setOrders]);

  const getOrdersByPatient = useCallback((patientId: string) => {
    return orders.filter(o => o.patientId === patientId).sort((a, b) => 
      new Date(b.orderedAt).getTime() - new Date(a.orderedAt).getTime()
    );
  }, [orders]);

  const getPendingOrders = useCallback(() => {
    return orders.filter(o => o.status === 'pending' || o.status === 'in_progress');
  }, [orders]);

  return {
    orders,
    createOrder,
    updateOrder,
    completeOrder,
    getOrdersByPatient,
    getPendingOrders,
  };
}

// Imaging Studies hook
export function useImagingStudies() {
  const [studies, setStudies] = useLocalStorage<ImagingStudy[]>('hus_imaging_studies', []);

  const createStudy = useCallback((study: Omit<ImagingStudy, 'id' | 'orderedAt'>) => {
    const newStudy: ImagingStudy = {
      ...study,
      id: Math.random().toString(36).substr(2, 9),
      orderedAt: new Date(),
    };
    setStudies(prev => [newStudy, ...prev]);
    return newStudy.id;
  }, [setStudies]);

  const updateStudy = useCallback((id: string, updates: Partial<ImagingStudy>) => {
    setStudies(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  }, [setStudies]);

  const addReport = useCallback((id: string, report: string, radiologist: string) => {
    setStudies(prev => prev.map(s => 
      s.id === id ? { 
        ...s, 
        status: 'reported' as const, 
        report, 
        radiologist, 
        reportedAt: new Date() 
      } : s
    ));
  }, [setStudies]);

  const getStudiesByPatient = useCallback((patientId: string) => {
    return studies.filter(s => s.patientId === patientId).sort((a, b) => 
      new Date(b.orderedAt).getTime() - new Date(a.orderedAt).getTime()
    );
  }, [studies]);

  const getPendingStudies = useCallback(() => {
    return studies.filter(s => s.status === 'ordered' || s.status === 'scheduled');
  }, [studies]);

  return {
    studies,
    createStudy,
    updateStudy,
    addReport,
    getStudiesByPatient,
    getPendingStudies,
  };
}

// Referrals hook
export function useReferrals() {
  const [referrals, setReferrals] = useLocalStorage<Referral[]>('hus_referrals', []);

  const createReferral = useCallback((referral: Omit<Referral, 'id' | 'createdAt'>) => {
    const newReferral: Referral = {
      ...referral,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setReferrals(prev => [newReferral, ...prev]);
    return newReferral.id;
  }, [setReferrals]);

  const updateReferral = useCallback((id: string, updates: Partial<Referral>) => {
    setReferrals(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  }, [setReferrals]);

  const sendReferral = useCallback((id: string) => {
    setReferrals(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'sent' as const, sentAt: new Date() } : r
    ));
  }, [setReferrals]);

  const completeReferral = useCallback((id: string) => {
    setReferrals(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'completed' as const, completedAt: new Date() } : r
    ));
  }, [setReferrals]);

  const getReferralsByPatient = useCallback((patientId: string) => {
    return referrals.filter(r => r.patientId === patientId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [referrals]);

  const getPendingReferrals = useCallback(() => {
    return referrals.filter(r => r.status === 'pending' || r.status === 'sent');
  }, [referrals]);

  return {
    referrals,
    createReferral,
    updateReferral,
    sendReferral,
    completeReferral,
    getReferralsByPatient,
    getPendingReferrals,
  };
}

// User Groups hook
export function useUserGroups() {
  const [groups, setGroups] = useLocalStorage<UserGroup[]>('hus_user_groups', []);

  const createGroup = useCallback((group: Omit<UserGroup, 'id' | 'createdAt'>) => {
    const newGroup: UserGroup = {
      ...group,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setGroups(prev => [...prev, newGroup]);
    return newGroup.id;
  }, [setGroups]);

  const updateGroup = useCallback((id: string, updates: Partial<UserGroup>) => {
    setGroups(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  }, [setGroups]);

  const deleteGroup = useCallback((id: string) => {
    setGroups(prev => prev.filter(g => g.id !== id));
  }, [setGroups]);

  const addMember = useCallback((groupId: string, userId: string) => {
    setGroups(prev => prev.map(g => 
      g.id === groupId ? { ...g, members: [...g.members, userId] } : g
    ));
  }, [setGroups]);

  const removeMember = useCallback((groupId: string, userId: string) => {
    setGroups(prev => prev.map(g => 
      g.id === groupId ? { ...g, members: g.members.filter(m => m !== userId) } : g
    ));
  }, [setGroups]);

  return {
    groups,
    createGroup,
    updateGroup,
    deleteGroup,
    addMember,
    removeMember,
  };
}

// Chat Channels hook
export function useChatChannels() {
  const [channels, setChannels] = useLocalStorage<ChatChannel[]>('hus_chat_channels', []);

  const createChannel = useCallback((channel: Omit<ChatChannel, 'id' | 'createdAt' | 'messages'>) => {
    const newChannel: ChatChannel = {
      ...channel,
      id: Math.random().toString(36).substr(2, 9),
      messages: [],
      createdAt: new Date(),
    };
    setChannels(prev => [...prev, newChannel]);
    return newChannel.id;
  }, [setChannels]);

  const deleteChannel = useCallback((id: string) => {
    setChannels(prev => prev.filter(c => c.id !== id));
  }, [setChannels]);

  const sendMessage = useCallback((channelId: string, message: Omit<ChatMessage, 'id' | 'sentAt' | 'isEdited'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Math.random().toString(36).substr(2, 9),
      sentAt: new Date(),
      isEdited: false,
    };
    setChannels(prev => prev.map(c => 
      c.id === channelId ? { ...c, messages: [...c.messages, newMessage] } : c
    ));
    return newMessage.id;
  }, [setChannels]);

  const getChannelMessages = useCallback((channelId: string, count: number = 50) => {
    const channel = channels.find(c => c.id === channelId);
    return channel?.messages.slice(-count) || [];
  }, [channels]);

  return {
    channels,
    createChannel,
    deleteChannel,
    sendMessage,
    getChannelMessages,
  };
}

// Appointments hook
export function useAppointments() {
  const [appointments, setAppointments] = useLocalStorage<Appointment[]>('hus_appointments', []);

  const createAppointment = useCallback((appointment: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setAppointments(prev => [...prev, newAppointment]);
    return newAppointment.id;
  }, [setAppointments]);

  const updateAppointment = useCallback((id: string, updates: Partial<Appointment>) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  }, [setAppointments]);

  const cancelAppointment = useCallback((id: string) => {
    setAppointments(prev => prev.map(a => 
      a.id === id ? { ...a, status: 'cancelled' as const } : a
    ));
  }, [setAppointments]);

  const getAppointmentsByPatient = useCallback((patientId: string) => {
    return appointments.filter(a => a.patientId === patientId && a.status !== 'cancelled')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [appointments]);

  const getAppointmentsByDoctor = useCallback((doctorId: string, date?: Date) => {
    let doctorAppointments = appointments.filter(a => a.doctorId === doctorId && a.status !== 'cancelled');
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      doctorAppointments = doctorAppointments.filter(a => {
        const apptDate = new Date(a.date);
        return apptDate >= startOfDay && apptDate <= endOfDay;
      });
    }
    return doctorAppointments.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [appointments]);

  const getTodayAppointments = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return appointments.filter(a => {
      const apptDate = new Date(a.date);
      return apptDate >= today && apptDate < tomorrow && a.status !== 'cancelled';
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [appointments]);

  return {
    appointments,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    getAppointmentsByPatient,
    getAppointmentsByDoctor,
    getTodayAppointments,
  };
}

// Electronic Signatures hook
export function useElectronicSignatures() {
  const [signatures, setSignatures] = useLocalStorage<ElectronicSignature[]>('hus_signatures', []);

  const addSignature = useCallback((signature: Omit<ElectronicSignature, 'id' | 'signedAt'>) => {
    const newSignature: ElectronicSignature = {
      ...signature,
      id: Math.random().toString(36).substr(2, 9),
      signedAt: new Date(),
    };
    setSignatures(prev => [newSignature, ...prev]);
    return newSignature.id;
  }, [setSignatures]);

  const getSignaturesByDocument = useCallback((documentType: string, documentId: string) => {
    return signatures.filter(s => s.documentType === documentType && s.documentId === documentId)
      .sort((a, b) => new Date(b.signedAt).getTime() - new Date(a.signedAt).getTime());
  }, [signatures]);

  const getSignaturesByUser = useCallback((userId: string) => {
    return signatures.filter(s => s.userId === userId)
      .sort((a, b) => new Date(b.signedAt).getTime() - new Date(a.signedAt).getTime());
  }, [signatures]);

  const verifySignature = useCallback((signatureId: string) => {
    return signatures.find(s => s.id === signatureId);
  }, [signatures]);

  return {
    signatures,
    addSignature,
    getSignaturesByDocument,
    getSignaturesByUser,
    verifySignature,
  };
}

// Form Versions hook
export function useFormVersions() {
  const [versions, setVersions] = useLocalStorage<FormVersion[]>('hus_form_versions', []);

  const createVersion = useCallback((version: Omit<FormVersion, 'id' | 'createdAt'>) => {
    const newVersion: FormVersion = {
      ...version,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setVersions(prev => [newVersion, ...prev]);
    return newVersion.id;
  }, [setVersions]);

  const getVersionsByTemplate = useCallback((templateId: string) => {
    return versions.filter(v => v.templateId === templateId)
      .sort((a, b) => b.version - a.version);
  }, [versions]);

  const getLatestVersion = useCallback((templateId: string) => {
    const templateVersions = versions.filter(v => v.templateId === templateId);
    if (templateVersions.length === 0) return null;
    return templateVersions.reduce((latest, current) => 
      current.version > latest.version ? current : latest
    );
  }, [versions]);

  const getVersionById = useCallback((versionId: string) => {
    return versions.find(v => v.id === versionId);
  }, [versions]);

  const restoreVersion = useCallback((versionId: string) => {
    const version = versions.find(v => v.id === versionId);
    return version?.data || null;
  }, [versions]);

  const compareVersions = useCallback((versionId1: string, versionId2: string) => {
    const v1 = versions.find(v => v.id === versionId1);
    const v2 = versions.find(v => v.id === versionId2);
    if (!v1 || !v2) return null;
    return {
      version1: v1,
      version2: v2,
      differences: findDifferences(v1.data, v2.data),
    };
  }, [versions]);

  return {
    versions,
    createVersion,
    getVersionsByTemplate,
    getLatestVersion,
    getVersionById,
    restoreVersion,
    compareVersions,
  };
}

// Helper function to find differences between two objects
function findDifferences(obj1: any, obj2: any, path = ''): string[] {
  const differences: string[] = [];
  const keys = new Set([...Object.keys(obj1 || {}), ...Object.keys(obj2 || {})]);
  
  keys.forEach(key => {
    const currentPath = path ? `${path}.${key}` : key;
    const val1 = obj1?.[key];
    const val2 = obj2?.[key];
    
    if (typeof val1 === 'object' && typeof val2 === 'object' && val1 !== null && val2 !== null) {
      differences.push(...findDifferences(val1, val2, currentPath));
    } else if (val1 !== val2) {
      differences.push(`${currentPath}: "${val1}" → "${val2}"`);
    }
  });
  
  return differences;
}

// Mass Print hook
export function useMassPrint() {
  const [printQueue, setPrintQueue] = useLocalStorage<string[]>('hus_print_queue', []);

  const addToQueue = useCallback((formId: string) => {
    setPrintQueue(prev => {
      if (prev.includes(formId)) return prev;
      return [...prev, formId];
    });
  }, [setPrintQueue]);

  const removeFromQueue = useCallback((formId: string) => {
    setPrintQueue(prev => prev.filter(id => id !== formId));
  }, [setPrintQueue]);

  const clearQueue = useCallback(() => {
    setPrintQueue([]);
  }, [setPrintQueue]);

  const getQueue = useCallback(() => {
    return printQueue;
  }, [printQueue]);

  const isInQueue = useCallback((formId: string) => {
    return printQueue.includes(formId);
  }, [printQueue]);

  return {
    printQueue,
    addToQueue,
    removeFromQueue,
    clearQueue,
    getQueue,
    isInQueue,
  };
}
