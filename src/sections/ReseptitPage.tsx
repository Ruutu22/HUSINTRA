import { useState } from 'react';
import { usePrescriptions } from '@/hooks/useStorage';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Pill, 
  Plus, 
  Search, 
  User,
  Calendar,
  Trash2,
  FileText,
  Download,
  Clock,
  Lock
} from 'lucide-react';
import { format } from 'date-fns';
import { fi } from 'date-fns/locale';

export function ReseptitPage() {
  const { prescriptions, addPrescription, deletePrescription, searchPrescriptions } = usePrescriptions();
  const { user } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState<string | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // New prescription form
  const [patientName, setPatientName] = useState('');
  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('');
  const [instructions, setInstructions] = useState('');
  const [validDays, setValidDays] = useState('30');
  const [isConfidential, setIsConfidential] = useState(false);

  // Search prescriptions
  const filteredPrescriptions = searchPrescriptions(searchQuery).filter(p => {
    if (activeTab === 'confidential') return p.isConfidential;
    if (activeTab === 'normal') return !p.isConfidential;
    return true;
  });

  const handleCreate = () => {
    if (patientName.trim() && medication.trim() && dosage.trim()) {
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + parseInt(validDays || '30'));

      addPrescription({
        patientName: patientName.trim(),
        medication: medication.trim(),
        dosage: dosage.trim(),
        instructions: instructions.trim(),
        prescribedBy: user?.id || '',
        prescribedByName: user?.name,
        validUntil,
        isConfidential,
      });

      // Reset form
      setPatientName('');
      setMedication('');
      setDosage('');
      setInstructions('');
      setValidDays('30');
      setIsConfidential(false);
      setIsCreateDialogOpen(false);
    }
  };

  const handleView = (id: string) => {
    setSelectedPrescription(id);
    setIsViewDialogOpen(true);
  };

  const selectedPrescriptionData = selectedPrescription 
    ? prescriptions.find(p => p.id === selectedPrescription) 
    : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reseptit</h2>
          <p className="text-gray-500">Hallitse potilaiden reseptejä</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]">
          <Plus className="w-4 h-4 mr-2" />
          Uusi resepti
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Hae potilaan, lääkkeen tai kirjoittajan nimellä..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="all">Kaikki</TabsTrigger>
          <TabsTrigger value="normal">Normaalit</TabsTrigger>
          <TabsTrigger value="confidential" className="flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Salassapidettävät
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {filteredPrescriptions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Pill className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-center">
                  {searchQuery ? 'Ei tuloksia haulle' : 'Ei reseptejä'}
                </p>
                <p className="text-sm text-gray-400 text-center mt-1">
                  {searchQuery ? 'Kokeile toista hakusanaa' : 'Luo uusi resepti painamalla yllä olevaa nappia'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredPrescriptions.map((prescription) => (
                <Card key={prescription.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            <Pill className="w-3 h-3 mr-1" />
                            Resepti
                          </Badge>
                          {prescription.isConfidential && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                              <Lock className="w-3 h-3 mr-1" />
                              Salassapidettävä
                            </Badge>
                          )}
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(prescription.prescribedAt), 'dd.MM.yyyy', { locale: fi })}
                          </span>
                          {prescription.validUntil && (
                            <span className={`text-xs flex items-center gap-1 ${
                              new Date(prescription.validUntil) < new Date() 
                                ? 'text-red-500' 
                                : 'text-amber-600'
                            }`}>
                              <Clock className="w-3 h-3" />
                              Voimassa: {format(new Date(prescription.validUntil), 'dd.MM.yyyy', { locale: fi })}
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          {prescription.patientName}
                        </h3>
                        <p className="text-sm text-gray-700 mt-1">
                          <strong>{prescription.medication}</strong> - {prescription.dosage}
                        </p>
                        {prescription.instructions && (
                          <p className="text-sm text-gray-500 mt-1">
                            {prescription.instructions}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          Kirjoittanut: {prescription.prescribedByName || 'Tuntematon'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleView(prescription.id)}
                          title="Näytä"
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deletePrescription(prescription.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Poista"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Prescription Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Uusi resepti</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Potilaan nimi *</Label>
              <Input 
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Esim. Matti Meikäläinen"
              />
            </div>
            <div>
              <Label>Lääke *</Label>
              <Input 
                value={medication}
                onChange={(e) => setMedication(e.target.value)}
                placeholder="Esim. Burana 600mg"
              />
            </div>
            <div>
              <Label>Annostus *</Label>
              <Input 
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="Esim. 1 tabletti 3x päivässä"
              />
            </div>
            <div>
              <Label>Ohjeet</Label>
              <Input 
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Esim. Otettava ruoan kanssa"
              />
            </div>
            <div>
              <Label>Voimassaolo (päivää)</Label>
              <Input 
                type="number"
                value={validDays}
                onChange={(e) => setValidDays(e.target.value)}
                placeholder="30"
              />
            </div>
            <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <input 
                type="checkbox"
                id="confidentialRx"
                checked={isConfidential}
                onChange={(e) => setIsConfidential(e.target.checked)}
                className="rounded border-amber-400"
              />
              <Label htmlFor="confidentialRx" className="cursor-pointer font-medium text-amber-800">
                Merkitse salassapidettäväksi
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Peruuta
            </Button>
            <Button 
              onClick={handleCreate}
              disabled={!patientName.trim() || !medication.trim() || !dosage.trim()}
              className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]"
            >
              Kirjoita resepti
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Prescription Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Resepti</span>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Download className="w-4 h-4 mr-2" />
                Tulosta
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedPrescriptionData && (
            <div className="printable-prescription bg-white p-8 border-2 border-gray-800">
              <div className="watermark">.ruutu</div>
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="text-3xl font-bold text-[#0066b3]">HUS</span>
                  <svg width="20" height="16" viewBox="0 0 28 24" fill="none" className="text-[#00a8b3]">
                    <path d="M14 0L28 12L14 24L0 12L14 0Z" fill="currentColor"/>
                  </svg>
                </div>
                <p className="text-xs text-gray-600">Helsingin yliopistollinen sairaala</p>
                <p className="text-lg font-bold mt-2">LÄÄKEMÄÄRÄYS / RESEPTI</p>
                {selectedPrescriptionData.isConfidential && (
                  <Badge variant="secondary" className="mt-2 bg-amber-100 text-amber-700">
                    <Lock className="w-3 h-3 mr-1" />
                    Salassapidettävä
                  </Badge>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Päivämäärä</p>
                    <p className="font-medium">
                      {format(new Date(selectedPrescriptionData.prescribedAt), 'dd.MM.yyyy', { locale: fi })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Voimassa asti</p>
                    <p className="font-medium">
                      {selectedPrescriptionData.validUntil 
                        ? format(new Date(selectedPrescriptionData.validUntil), 'dd.MM.yyyy', { locale: fi })
                        : 'Ei määritelty'}
                    </p>
                  </div>
                </div>

                <div className="border-t border-b border-gray-300 py-4">
                  <p className="text-sm text-gray-500">Potilas</p>
                  <p className="text-xl font-bold">{selectedPrescriptionData.patientName}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Lääke</p>
                  <p className="text-lg font-bold">{selectedPrescriptionData.medication}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Annostus</p>
                  <p className="font-medium">{selectedPrescriptionData.dosage}</p>
                </div>

                {selectedPrescriptionData.instructions && (
                  <div>
                    <p className="text-sm text-gray-500">Ohjeet</p>
                    <p className="font-medium">{selectedPrescriptionData.instructions}</p>
                  </div>
                )}

                <div className="border-t border-gray-300 pt-4 mt-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-sm text-gray-500">Määrännyt</p>
                      <p className="font-medium">{selectedPrescriptionData.prescribedByName || 'Tuntematon'}</p>
                    </div>
                    <div className="text-center">
                      <div className="border-b border-black w-48 mb-1"></div>
                      <p className="text-sm">Allekirjoitus</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-prescription, .printable-prescription * {
            visibility: visible;
          }
          .printable-prescription {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
          }
          .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 72px;
            color: rgba(0, 0, 0, 0.08);
            pointer-events: none;
            z-index: 1000;
            font-weight: bold;
          }
        }
      `}</style>
    </div>
  );
}
