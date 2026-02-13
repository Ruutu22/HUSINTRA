import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useDiagnoses, usePatients, useAuditLogs } from '@/hooks/useStorage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Search, 
  Plus, 
  Stethoscope, 
  User, 
  Calendar, 
  Trash2, 
  Edit2,
  BookOpen
} from 'lucide-react';

export function DiagnoositPage() {
  const { user, isJYL } = useAuth();
  const { diagnoses, categories, addDiagnosis, deleteDiagnosis, addCategory, updateCategory, deleteCategory } = useDiagnoses();
  const { patients, getPatientById } = usePatients();
  const { addLog } = useAuditLogs();

  const [activeTab, setActiveTab] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Dialog states
  const [isAddDiagnosisOpen, setIsAddDiagnosisOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false);
  const [selectedCategoryForEdit, setSelectedCategoryForEdit] = useState<any>(null);
  
  // New diagnosis form
  const [newDiagnosis, setNewDiagnosis] = useState({
    patientId: '',
    categoryId: '',
    code: '',
    name: '',
    description: '',
    isPrimary: false,
    isChronic: false,
    notes: '',
  });

  // New category form
  const [newCategory, setNewCategory] = useState({
    code: '',
    name: '',
    description: '',
    commonSymptoms: '',
    typicalTreatments: '',
  });

  // Filter diagnoses
  const filteredDiagnoses = diagnoses.filter(d => {
    const matchesSearch = 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.diagnosedByName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || d.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Filter categories
  const filteredCategories = selectedCategory === 'all' 
    ? categories 
    : categories.filter(c => c.id === selectedCategory);

  const handleAddDiagnosis = () => {
    if (!user || !newDiagnosis.patientId || !newDiagnosis.name) return;
    
    const category = categories.find(c => c.id === newDiagnosis.categoryId);
    
    addDiagnosis({
      ...newDiagnosis,
      code: category?.code || newDiagnosis.code,
      diagnosedBy: user.id,
      diagnosedByName: user.name,
    });

    addLog({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'create_diagnosis',
      targetName: newDiagnosis.name,
      details: `Diagnoosi lisätty potilaalle`,
    });

    setNewDiagnosis({
      patientId: '',
      categoryId: '',
      code: '',
      name: '',
      description: '',
      isPrimary: false,
      isChronic: false,
      notes: '',
    });
    setIsAddDiagnosisOpen(false);
  };

  const handleAddCategory = () => {
    if (!newCategory.code || !newCategory.name) return;
    
    addCategory({
      code: newCategory.code,
      name: newCategory.name,
      description: newCategory.description,
      commonSymptoms: newCategory.commonSymptoms.split(',').map(s => s.trim()).filter(Boolean),
      typicalTreatments: newCategory.typicalTreatments.split(',').map(s => s.trim()).filter(Boolean),
      isActive: true,
    });

    setNewCategory({
      code: '',
      name: '',
      description: '',
      commonSymptoms: '',
      typicalTreatments: '',
    });
    setIsAddCategoryOpen(false);
  };

  const handleUpdateCategory = () => {
    if (!selectedCategoryForEdit) return;
    
    updateCategory(selectedCategoryForEdit.id, {
      code: selectedCategoryForEdit.code,
      name: selectedCategoryForEdit.name,
      description: selectedCategoryForEdit.description,
      commonSymptoms: selectedCategoryForEdit.commonSymptoms?.split(',').map((s: string) => s.trim()).filter(Boolean),
      typicalTreatments: selectedCategoryForEdit.typicalTreatments?.split(',').map((s: string) => s.trim()).filter(Boolean),
    });

    setIsEditCategoryOpen(false);
    setSelectedCategoryForEdit(null);
  };

  const getPatientName = (patientId: string) => {
    const patient = getPatientById(patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Tuntematon';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Diagnoosit</h1>
          <p className="text-gray-500 mt-1">Hallinnoi diagnooseja ja diagnoosikategorioita</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsAddDiagnosisOpen(true)} className="bg-[#0066b3] hover:bg-[#005291]">
            <Plus className="w-4 h-4 mr-2" />
            Uusi diagnoosi
          </Button>
          {isJYL && (
            <Button onClick={() => setIsAddCategoryOpen(true)} variant="outline">
              <BookOpen className="w-4 h-4 mr-2" />
              Uusi kategoria
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="list">Kaikki diagnoosit</TabsTrigger>
          <TabsTrigger value="categories">Diagnoosikategoriat</TabsTrigger>
          <TabsTrigger value="bypatient">Potilaittain</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Hae diagnooseja..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Kaikki kategoriat" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Kaikki kategoriat</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.code} - {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Diagnoses List */}
          <div className="grid gap-4">
            {filteredDiagnoses.map((diagnosis) => (
              <Card key={diagnosis.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#0066b3] flex items-center justify-center text-white">
                        <Stethoscope className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg">{diagnosis.name}</h3>
                          <Badge variant="outline">{diagnosis.code}</Badge>
                          {diagnosis.isPrimary && (
                            <Badge className="bg-blue-100 text-blue-800">Ensisijainen</Badge>
                          )}
                          {diagnosis.isChronic && (
                            <Badge className="bg-orange-100 text-orange-800">Krooninen</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          <User className="w-3 h-3 inline mr-1" />
                          {getPatientName(diagnosis.patientId)}
                        </p>
                        <p className="text-sm text-gray-500">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {new Date(diagnosis.diagnosedAt).toLocaleDateString('fi-FI')} - {diagnosis.diagnosedByName}
                        </p>
                        {diagnosis.description && (
                          <p className="text-sm text-gray-600 mt-2">{diagnosis.description}</p>
                        )}
                        {diagnosis.notes && (
                          <p className="text-sm text-gray-500 mt-1 italic">{diagnosis.notes}</p>
                        )}
                      </div>
                    </div>
                    {(isJYL || diagnosis.diagnosedBy === user?.id) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteDiagnosis(diagnosis.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredDiagnoses.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Stethoscope className="w-12 h-12 text-gray-300 mb-4" />
                  <p className="text-gray-500">Ei diagnooseja</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((category) => (
              <Card key={category.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge className="mb-2">{category.code}</Badge>
                      <CardTitle className="text-lg">{category.name}</CardTitle>
                    </div>
                    {isJYL && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8"
                          onClick={() => {
                            setSelectedCategoryForEdit({
                              ...category,
                              commonSymptoms: category.commonSymptoms?.join(', ') || '',
                              typicalTreatments: category.typicalTreatments?.join(', ') || '',
                            });
                            setIsEditCategoryOpen(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-red-500"
                          onClick={() => deleteCategory(category.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {category.description && (
                    <p className="text-sm text-gray-600 mb-3">{category.description}</p>
                  )}
                  {category.commonSymptoms && category.commonSymptoms.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs text-gray-500 font-medium">Yleiset oireet:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {category.commonSymptoms.map((symptom, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {symptom}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {category.typicalTreatments && category.typicalTreatments.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Tyypilliset hoidot:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {category.typicalTreatments.map((treatment, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {treatment}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="bypatient" className="space-y-4">
          {/* Group by patient */}
          <ScrollArea className="h-[600px]">
            <div className="space-y-6">
              {patients.map((patient) => {
                const patientDiagnoses = diagnoses.filter(d => d.patientId === patient.id);
                if (patientDiagnoses.length === 0) return null;
                
                return (
                  <Card key={patient.id}>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <User className="w-5 h-5 mr-2" />
                        {patient.firstName} {patient.lastName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {patientDiagnoses.map((diagnosis) => (
                          <div key={diagnosis.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div>
                              <p className="font-medium">{diagnosis.name}</p>
                              <p className="text-sm text-gray-500">
                                {diagnosis.code} • {new Date(diagnosis.diagnosedAt).toLocaleDateString('fi-FI')}
                              </p>
                            </div>
                            <div className="flex gap-1">
                              {diagnosis.isPrimary && (
                                <Badge className="bg-blue-100 text-blue-800 text-xs">Ensisijainen</Badge>
                              )}
                              {diagnosis.isChronic && (
                                <Badge className="bg-orange-100 text-orange-800 text-xs">Krooninen</Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      {/* Add Diagnosis Dialog */}
      <Dialog open={isAddDiagnosisOpen} onOpenChange={setIsAddDiagnosisOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Uusi diagnoosi</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Potilas *</Label>
              <Select 
                value={newDiagnosis.patientId} 
                onValueChange={(value) => setNewDiagnosis({ ...newDiagnosis, patientId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Valitse potilas..." />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.firstName} {patient.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Diagnoosikategoria</Label>
              <Select 
                value={newDiagnosis.categoryId} 
                onValueChange={(value) => {
                  const category = categories.find(c => c.id === value);
                  setNewDiagnosis({ 
                    ...newDiagnosis, 
                    categoryId: value,
                    code: category?.code || '',
                    name: category?.name || '',
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Valitse kategoria..." />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.code} - {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Koodi</Label>
                <Input
                  value={newDiagnosis.code}
                  onChange={(e) => setNewDiagnosis({ ...newDiagnosis, code: e.target.value })}
                  placeholder="Esim. I10"
                />
              </div>
              <div className="space-y-2">
                <Label>Nimi *</Label>
                <Input
                  value={newDiagnosis.name}
                  onChange={(e) => setNewDiagnosis({ ...newDiagnosis, name: e.target.value })}
                  placeholder="Diagnoosin nimi"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Kuvaus</Label>
              <Textarea
                value={newDiagnosis.description}
                onChange={(e) => setNewDiagnosis({ ...newDiagnosis, description: e.target.value })}
                placeholder="Diagnoosin kuvaus..."
              />
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newDiagnosis.isPrimary}
                  onChange={(e) => setNewDiagnosis({ ...newDiagnosis, isPrimary: e.target.checked })}
                />
                <span>Ensisijainen diagnoosi</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newDiagnosis.isChronic}
                  onChange={(e) => setNewDiagnosis({ ...newDiagnosis, isChronic: e.target.checked })}
                />
                <span>Krooninen</span>
              </label>
            </div>

            <div className="space-y-2">
              <Label>Muistiinpanot</Label>
              <Textarea
                value={newDiagnosis.notes}
                onChange={(e) => setNewDiagnosis({ ...newDiagnosis, notes: e.target.value })}
                placeholder="Lisätietoja..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDiagnosisOpen(false)}>Peruuta</Button>
            <Button onClick={handleAddDiagnosis} className="bg-[#0066b3] hover:bg-[#005291]">
              Tallenna diagnoosi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Category Dialog */}
      <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Uusi diagnoosikategoria</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>ICD-10 Koodi *</Label>
                <Input
                  value={newCategory.code}
                  onChange={(e) => setNewCategory({ ...newCategory, code: e.target.value })}
                  placeholder="Esim. I10"
                />
              </div>
              <div className="space-y-2">
                <Label>Nimi *</Label>
                <Input
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="Kategorian nimi"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Kuvaus</Label>
              <Textarea
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                placeholder="Kategorian kuvaus..."
              />
            </div>
            <div className="space-y-2">
              <Label>Yleiset oireet (pilkuilla eroteltuna)</Label>
              <Input
                value={newCategory.commonSymptoms}
                onChange={(e) => setNewCategory({ ...newCategory, commonSymptoms: e.target.value })}
                placeholder="Esim. Päänsärky, Huimaus, Väsymys"
              />
            </div>
            <div className="space-y-2">
              <Label>Tyypilliset hoidot (pilkuilla eroteltuna)</Label>
              <Input
                value={newCategory.typicalTreatments}
                onChange={(e) => setNewCategory({ ...newCategory, typicalTreatments: e.target.value })}
                placeholder="Esim. Lepo, Lääkitys, Fysioterapia"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddCategoryOpen(false)}>Peruuta</Button>
            <Button onClick={handleAddCategory} className="bg-[#0066b3] hover:bg-[#005291]">
              Tallenna kategoria
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={isEditCategoryOpen} onOpenChange={setIsEditCategoryOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Muokkaa kategoriaa</DialogTitle>
          </DialogHeader>
          {selectedCategoryForEdit && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>ICD-10 Koodi</Label>
                  <Input
                    value={selectedCategoryForEdit.code}
                    onChange={(e) => setSelectedCategoryForEdit({ ...selectedCategoryForEdit, code: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nimi</Label>
                  <Input
                    value={selectedCategoryForEdit.name}
                    onChange={(e) => setSelectedCategoryForEdit({ ...selectedCategoryForEdit, name: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Kuvaus</Label>
                <Textarea
                  value={selectedCategoryForEdit.description}
                  onChange={(e) => setSelectedCategoryForEdit({ ...selectedCategoryForEdit, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Yleiset oireet</Label>
                <Input
                  value={selectedCategoryForEdit.commonSymptoms}
                  onChange={(e) => setSelectedCategoryForEdit({ ...selectedCategoryForEdit, commonSymptoms: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tyypilliset hoidot</Label>
                <Input
                  value={selectedCategoryForEdit.typicalTreatments}
                  onChange={(e) => setSelectedCategoryForEdit({ ...selectedCategoryForEdit, typicalTreatments: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditCategoryOpen(false)}>Peruuta</Button>
            <Button onClick={handleUpdateCategory} className="bg-[#0066b3] hover:bg-[#005291]">
              Tallenna muutokset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
