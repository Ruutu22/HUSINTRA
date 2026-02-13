import { useState } from 'react';
import { useUsers, useJobTitles, usePatientAccounts, usePatients } from '@/hooks/useStorage';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Users, 
  Plus, 
  Trash2, 
  User,
  Clock,
  Shield,
  Copy,
  Check,
  Briefcase,
  Save,
  UserCircle,
  Stethoscope
} from 'lucide-react';
import { format } from 'date-fns';
import type { UserRole } from '@/types';

export function KayttajatPage() {
  const { activeUsers, addUser, deleteUser } = useUsers();
  const { jobTitles, addJobTitle, deleteJobTitle } = useJobTitles();
  const { accounts: patientAccounts, createAccount: createPatientAccount, deleteAccount: deletePatientAccount } = usePatientAccounts();
  const { patients } = usePatients();
  const { isJYL } = useAuth();
  
  // Dialog states
  const [isCreateStaffDialogOpen, setIsCreateStaffDialogOpen] = useState(false);
  const [isCreatePatientDialogOpen, setIsCreatePatientDialogOpen] = useState(false);
  const [isCreateJobDialogOpen, setIsCreateJobDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('staff');

  // Staff form
  const [staffName, setStaffName] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<UserRole>('LÄÄKÄRI');
  const [staffJobTitleId, setStaffJobTitleId] = useState('');
  const [staffSupervisorId, setStaffSupervisorId] = useState('');
  const [staffExpiryValue, setStaffExpiryValue] = useState('30');
  const [staffExpiryUnit, setStaffExpiryUnit] = useState<'minutes' | 'hours' | 'days' | 'weeks' | 'months'>('days');

  // Patient account form
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientUsername, setPatientUsername] = useState('');
  const [patientPassword, setPatientPassword] = useState('');
  const [patientExpiryValue, setPatientExpiryValue] = useState('12');
  const [patientExpiryUnit, setPatientExpiryUnit] = useState<'months'>('months');
  const [patientPermissions, setPatientPermissions] = useState({
    canViewRecords: true,
    canViewPrescriptions: true,
    canViewLabResults: true,
    canViewAppointments: true,
    canSendMessages: true,
    canSubmitFeedback: true,
  });

  // Job title form
  const [jobName, setJobName] = useState('');
  const [jobLevel, setJobLevel] = useState('50');
  const [jobColor, setJobColor] = useState('#0066b3');

  if (!isJYL) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Pääsy evätty</h2>
        <p className="text-gray-500 text-center max-w-md mt-2">
          Vain johtavalla ylilääkärillä on oikeus hallita käyttäjiä.
        </p>
      </div>
    );
  }

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let result = '';
    for (let i = 0; i < 12; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleCreateStaff = () => {
    if (staffName.trim() && staffUsername.trim() && staffPassword.trim()) {
      const selectedJob = jobTitles.find(j => j.id === staffJobTitleId);
      
      addUser(
        {
          username: staffUsername.trim(),
          name: staffName.trim(),
          role: staffRole as UserRole,
          jobTitleId: staffJobTitleId || undefined,
          jobTitle: selectedJob?.name,
          supervisorId: staffSupervisorId || undefined,
        },
        { value: parseInt(staffExpiryValue) || 30, unit: staffExpiryUnit }
      );

      // Reset form
      setStaffName('');
      setStaffUsername('');
      setStaffPassword('');
      setStaffRole('LÄÄKÄRI');
      setStaffJobTitleId('');
      setStaffSupervisorId('');
      setStaffExpiryValue('30');
      setStaffExpiryUnit('days');
      setIsCreateStaffDialogOpen(false);
    }
  };

  const handleCreatePatientAccount = () => {
    if (selectedPatientId && patientUsername.trim() && patientPassword.trim()) {
      let expiresAt: Date | undefined;
      if (patientExpiryValue) {
        expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + parseInt(patientExpiryValue));
      }

      createPatientAccount({
        patientId: selectedPatientId,
        username: patientUsername.trim(),
        password: patientPassword.trim(),
        isActive: true,
        expiresAt,
        ...patientPermissions,
      });

      // Reset form
      setSelectedPatientId('');
      setPatientUsername('');
      setPatientPassword('');
      setPatientExpiryValue('12');
      setPatientPermissions({
        canViewRecords: true,
        canViewPrescriptions: true,
        canViewLabResults: true,
        canViewAppointments: true,
        canSendMessages: true,
        canSubmitFeedback: true,
      });
      setIsCreatePatientDialogOpen(false);
    }
  };

  const handleCreateJobTitle = () => {
    if (jobName.trim()) {
      addJobTitle({
        name: jobName.trim(),
        level: parseInt(jobLevel) || 50,
        color: jobColor,
      });
      setJobName('');
      setJobLevel('50');
      setJobColor('#0066b3');
      setIsCreateJobDialogOpen(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getExpiryText = (expiresAt?: Date) => {
    if (!expiresAt) return 'Ei vanhene';
    const now = new Date();
    const diff = new Date(expiresAt).getTime() - now.getTime();
    
    if (diff < 0) return 'Vanhentunut';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (days > 30) return `${Math.floor(days / 30)} kk`;
    if (days > 0) return `${days} pv`;
    if (hours > 0) return `${hours} h`;
    return `${minutes} min`;
  };

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Tuntematon potilas';
  };

  // Filter staff users (not patients)
  const staffUsers = activeUsers.filter(u => !u.isPatient);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Käyttäjähallinta</h2>
          <p className="text-gray-500">Luo ja hallitse henkilökunta- ja potilastunnuksia</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsCreateJobDialogOpen(true)}>
            <Briefcase className="w-4 h-4 mr-2" />
            Tehtävänkuva
          </Button>
          <Button variant="outline" onClick={() => setIsCreatePatientDialogOpen(true)}>
            <UserCircle className="w-4 h-4 mr-2" />
            Potilastunnus
          </Button>
          <Button onClick={() => setIsCreateStaffDialogOpen(true)} className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]">
            <Plus className="w-4 h-4 mr-2" />
            Henkilökunta
          </Button>
        </div>
      </div>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm text-blue-800 font-medium">Tietoa käyttäjähallinnasta</p>
              <p className="text-sm text-blue-600 mt-1">
                <strong>Henkilökuntatunnukset:</strong> Väliaikaiset tunnukset työntekijöille. Voit määrittää voimassaoloajan, roolin ja esihenkilön.<br/>
                <strong>Potilastunnukset:</strong> Liitetään olemassa olevaan potilasprofiiliin. Potilaat voivat kirjautua ja nähdä omat tietonsa.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="staff" className="flex items-center gap-1">
            <Stethoscope className="w-4 h-4" />
            Henkilökunta ({staffUsers.length})
          </TabsTrigger>
          <TabsTrigger value="patients" className="flex items-center gap-1">
            <UserCircle className="w-4 h-4" />
            Potilaat ({patientAccounts.length})
          </TabsTrigger>
          <TabsTrigger value="jobs" className="flex items-center gap-1">
            <Briefcase className="w-4 h-4" />
            Tehtävänkuvat ({jobTitles.length})
          </TabsTrigger>
        </TabsList>

        {/* Staff Users Tab */}
        <TabsContent value="staff" className="mt-4">
          {staffUsers.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Stethoscope className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-center">Ei henkilökuntatunnuksia</p>
                <p className="text-sm text-gray-400 text-center mt-1">Luo uusi tunnus yllä olevasta napista</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {staffUsers.map((user) => {
                const job = jobTitles.find(j => j.id === user.jobTitleId);
                const supervisor = staffUsers.find(u => u.id === user.supervisorId);
                
                return (
                  <Card key={user.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge 
                              variant="secondary" 
                              style={{ 
                                backgroundColor: job?.color || '#0066b3', 
                                color: 'white' 
                              }}
                            >
                              {job?.name || user.role}
                            </Badge>
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {getExpiryText(user.expiresAt)}
                            </span>
                          </div>
                          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            {user.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-sm text-gray-500">Tunnus: <code className="bg-gray-100 px-1 rounded">{user.username}</code></p>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-5 w-5"
                              onClick={() => copyToClipboard(user.username, `user-${user.id}`)}
                            >
                              {copiedId === `user-${user.id}` ? (
                                <Check className="w-3 h-3 text-green-500" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          {supervisor && (
                            <p className="text-xs text-gray-400 mt-1">
                              Esihenkilö: {supervisor.name}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteUser(user.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Poista käyttäjä"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Patient Accounts Tab */}
        <TabsContent value="patients" className="mt-4">
          {patientAccounts.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <UserCircle className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-center">Ei potilastunnuksia</p>
                <p className="text-sm text-gray-400 text-center mt-1">Luo potilaalle kirjautumistunnus</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {patientAccounts.map((account) => (
                <Card key={account.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            <UserCircle className="w-3 h-3 mr-1" />
                            Potilas
                          </Badge>
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {getExpiryText(account.expiresAt)}
                          </span>
                          {!account.isActive && (
                            <Badge variant="secondary" className="bg-red-100 text-red-700">
                              Passiivinen
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-900">
                          {getPatientName(account.patientId)}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-sm text-gray-500">Tunnus: <code className="bg-gray-100 px-1 rounded">{account.username}</code></p>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-5 w-5"
                            onClick={() => copyToClipboard(account.username, `pat-${account.id}`)}
                          >
                            {copiedId === `pat-${account.id}` ? (
                              <Check className="w-3 h-3 text-green-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {account.canViewRecords && <Badge variant="outline" className="text-xs">Tiedot</Badge>}
                          {account.canViewPrescriptions && <Badge variant="outline" className="text-xs">Reseptit</Badge>}
                          {account.canViewLabResults && <Badge variant="outline" className="text-xs">Labra</Badge>}
                          {account.canViewAppointments && <Badge variant="outline" className="text-xs">Ajat</Badge>}
                          {account.canSendMessages && <Badge variant="outline" className="text-xs">Viestit</Badge>}
                          {account.canSubmitFeedback && <Badge variant="outline" className="text-xs">Palaute</Badge>}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deletePatientAccount(account.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Poista tunnus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Job Titles Tab */}
        <TabsContent value="jobs" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {jobTitles.map((job) => (
              <Card key={job.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-semibold"
                      style={{ backgroundColor: job.color }}
                    >
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{job.name}</h3>
                      <p className="text-xs text-gray-500">Taso: {job.level}</p>
                    </div>
                    {!['jyl', 'erikoislaakari', 'laakari', 'ensihoitaja', 'hoitaja'].includes(job.id) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteJobTitle(job.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Staff Dialog */}
      <Dialog open={isCreateStaffDialogOpen} onOpenChange={setIsCreateStaffDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5" />
              Luo henkilökuntatunnus
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4 py-4 pr-4">
              <div>
                <Label>Koko nimi *</Label>
                <Input 
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Esim. Tohtori Virtanen"
                />
              </div>
              <div>
                <Label>Käyttäjätunnus *</Label>
                <Input 
                  value={staffUsername}
                  onChange={(e) => setStaffUsername(e.target.value)}
                  placeholder="Esim. tohtori.virtanen"
                />
              </div>
              <div>
                <Label>Tehtävänkuva</Label>
                <Select value={staffJobTitleId} onValueChange={setStaffJobTitleId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Valitse tehtävänkuva..." />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTitles.map((job) => (
                      <SelectItem key={job.id} value={job.id}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: job.color }} />
                          {job.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Rooli</Label>
                <Select value={staffRole} onValueChange={(v) => setStaffRole(v as UserRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LÄÄKÄRI">Lääkäri</SelectItem>
                    <SelectItem value="ERIKOISLÄÄKÄRI">Erikoislääkäri</SelectItem>
                    <SelectItem value="HOITAJA">Hoitaja</SelectItem>
                    <SelectItem value="ENSIHOITAJA">Ensihoitaja</SelectItem>
                    <SelectItem value="JYL">Johtava ylilääkäri</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Esihenkilö</Label>
                <Select value={staffSupervisorId} onValueChange={setStaffSupervisorId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Valitse esihenkilö..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Ei esihenkilöä</SelectItem>
                    {staffUsers.filter(u => u.role === 'JYL' || u.role === 'ERIKOISLÄÄKÄRI').map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.name} ({u.jobTitle || u.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Salasana *</Label>
                <div className="flex gap-2">
                  <Input 
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder="Salasana"
                    type="text"
                    className="flex-1"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => setStaffPassword(generatePassword())}
                    type="button"
                  >
                    Arvo
                  </Button>
                </div>
              </div>
              <div>
                <Label>Voimassaolo</Label>
                <div className="flex gap-2">
                  <Input 
                    type="number"
                    value={staffExpiryValue}
                    onChange={(e) => setStaffExpiryValue(e.target.value)}
                    className="w-24"
                    min="1"
                  />
                  <Select value={staffExpiryUnit} onValueChange={(v: any) => setStaffExpiryUnit(v)}>
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Minuuttia</SelectItem>
                      <SelectItem value="hours">Tuntia</SelectItem>
                      <SelectItem value="days">Päivää</SelectItem>
                      <SelectItem value="weeks">Viikkoa</SelectItem>
                      <SelectItem value="months">Kuukautta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateStaffDialogOpen(false)}>
              Peruuta
            </Button>
            <Button 
              onClick={handleCreateStaff}
              disabled={!staffName.trim() || !staffUsername.trim() || !staffPassword.trim()}
              className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]"
            >
              <Save className="w-4 h-4 mr-2" />
              Luo tunnus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Patient Account Dialog */}
      <Dialog open={isCreatePatientDialogOpen} onOpenChange={setIsCreatePatientDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCircle className="w-5 h-5" />
              Luo potilastunnus
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4 py-4 pr-4">
              <div>
                <Label>Valitse potilas *</Label>
                <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Valitse potilas rekisteristä..." />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName} (s. {format(new Date(patient.birthDate), 'dd.MM.yyyy')})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {patients.length === 0 && (
                  <p className="text-sm text-amber-600 mt-2">
                    Ei potilaita rekisterissä. Lisää potilas ensin Potilasrekisteriin.
                  </p>
                )}
              </div>

              <div>
                <Label>Käyttäjätunnus *</Label>
                <Input 
                  value={patientUsername}
                  onChange={(e) => setPatientUsername(e.target.value)}
                  placeholder="Esim. matti.meikalainen"
                />
              </div>

              <div>
                <Label>Salasana *</Label>
                <div className="flex gap-2">
                  <Input 
                    value={patientPassword}
                    onChange={(e) => setPatientPassword(e.target.value)}
                    placeholder="Salasana"
                    type="text"
                    className="flex-1"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => setPatientPassword(generatePassword())}
                    type="button"
                  >
                    Arvo
                  </Button>
                </div>
              </div>

              <div>
                <Label>Voimassaolo</Label>
                <div className="flex gap-2">
                  <Input 
                    type="number"
                    value={patientExpiryValue}
                    onChange={(e) => setPatientExpiryValue(e.target.value)}
                    className="w-24"
                    min="1"
                  />
                  <Select value={patientExpiryUnit} onValueChange={(v: any) => setPatientExpiryUnit(v)}>
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="months">Kuukautta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Käyttöoikeudet</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={patientPermissions.canViewRecords}
                      onCheckedChange={(c) => setPatientPermissions(p => ({ ...p, canViewRecords: !!c }))}
                    />
                    <span className="text-sm">Näytä potilastiedot</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={patientPermissions.canViewPrescriptions}
                      onCheckedChange={(c) => setPatientPermissions(p => ({ ...p, canViewPrescriptions: !!c }))}
                    />
                    <span className="text-sm">Näytä reseptit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={patientPermissions.canViewLabResults}
                      onCheckedChange={(c) => setPatientPermissions(p => ({ ...p, canViewLabResults: !!c }))}
                    />
                    <span className="text-sm">Näytä laboratoriotulokset</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={patientPermissions.canViewAppointments}
                      onCheckedChange={(c) => setPatientPermissions(p => ({ ...p, canViewAppointments: !!c }))}
                    />
                    <span className="text-sm">Näytä ajat</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={patientPermissions.canSendMessages}
                      onCheckedChange={(c) => setPatientPermissions(p => ({ ...p, canSendMessages: !!c }))}
                    />
                    <span className="text-sm">Salli viestien lähetys</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      checked={patientPermissions.canSubmitFeedback}
                      onCheckedChange={(c) => setPatientPermissions(p => ({ ...p, canSubmitFeedback: !!c }))}
                    />
                    <span className="text-sm">Salli palautteen lähetys</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreatePatientDialogOpen(false)}>
              Peruuta
            </Button>
            <Button 
              onClick={handleCreatePatientAccount}
              disabled={!selectedPatientId || !patientUsername.trim() || !patientPassword.trim()}
              className="bg-gradient-to-r from-green-600 to-green-500"
            >
              <Save className="w-4 h-4 mr-2" />
              Luo potilastunnus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Job Title Dialog */}
      <Dialog open={isCreateJobDialogOpen} onOpenChange={setIsCreateJobDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Uusi tehtävänkuva</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Nimi *</Label>
              <Input 
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                placeholder="Esim. Sairaanhoitaja"
              />
            </div>
            <div>
              <Label>Taso (1-100)</Label>
              <Input 
                type="number"
                value={jobLevel}
                onChange={(e) => setJobLevel(e.target.value)}
                min="1"
                max="100"
              />
            </div>
            <div>
              <Label>Väri</Label>
              <div className="flex gap-2">
                <Input 
                  type="color"
                  value={jobColor}
                  onChange={(e) => setJobColor(e.target.value)}
                  className="w-16 h-10 p-1"
                />
                <Input 
                  value={jobColor}
                  onChange={(e) => setJobColor(e.target.value)}
                  placeholder="#0066b3"
                  className="flex-1"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateJobDialogOpen(false)}>
              Peruuta
            </Button>
            <Button 
              onClick={handleCreateJobTitle}
              disabled={!jobName.trim()}
              className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]"
            >
              <Save className="w-4 h-4 mr-2" />
              Luo tehtävänkuva
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
