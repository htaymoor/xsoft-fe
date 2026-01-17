import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Download, Play, Trash2, Plus, Settings, History, BarChart3, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import api from '@/services/api';

interface Backup {
  id: number;
  name: string;
  type: 'full' | 'incremental' | 'file_system' | 'database';
  status: 'pending' | 'running' | 'completed' | 'failed';
  path: string;
  disk: string;
  size: number;
  is_encrypted: boolean;
  is_compressed: boolean;
  created_at: string;
  completed_at?: string;
  error_message?: string;
  user?: {
    name: string;
  };
}

interface BackupSchedule {
  id: number;
  name: string;
  type: string;
  frequency: string;
  is_active: boolean;
  last_run_at?: string;
  next_run_at?: string;
  user?: {
    name: string;
  };
}

interface BackupHistory {
  id: number;
  operation: string;
  status: 'success' | 'failed' | 'warning';
  message: string;
  executed_at: string;
  user?: {
    name: string;
  };
}

const Backups: React.FC = () => {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [schedules, setSchedules] = useState<BackupSchedule[]>([]);
  const [history, setHistory] = useState<BackupHistory[]>([]);
  const [statistics, setStatistics] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<Backup | null>(null);
  const { toast } = useToast();

  // Form states
  const [backupForm, setBackupForm] = useState({
    name: '',
    type: 'full',
    includes: '',
    excludes: '',
    disk: 'local',
    encrypt: false,
    compress: true,
  });

  const [scheduleForm, setScheduleForm] = useState({
    name: '',
    type: 'full',
    frequency: 'daily',
    scheduled_time: '02:00',
    scheduled_days: [] as number[],
    is_active: true,
    includes: '',
    excludes: '',
    disk: 'local',
    encrypt: false,
    compress: true,
    retention_days: 30,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [backupsRes, schedulesRes, historyRes, statsRes] = await Promise.all([
        api.get('/backups'),
        api.get('/backup-schedules'),
        api.get('/backup-history'),
        api.get('/backup-statistics'),
      ]);

      setBackups(backupsRes.data);
      setSchedules(schedulesRes.data);
      setHistory(historyRes.data);
      setStatistics(statsRes.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load backup data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const createBackup = async () => {
    try {
      const response = await api.post('/backups', {
        ...backupForm,
        includes: backupForm.includes ? backupForm.includes.split(',').map(s => s.trim()) : null,
        excludes: backupForm.excludes ? backupForm.excludes.split(',').map(s => s.trim()) : null,
      });

      toast({
        title: 'Success',
        description: 'Backup creation started',
      });

      setCreateDialogOpen(false);
      setBackupForm({
        name: '',
        type: 'full',
        includes: '',
        excludes: '',
        disk: 'local',
        encrypt: false,
        compress: true,
      });

      loadData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create backup',
        variant: 'destructive',
      });
    }
  };

  const createSchedule = async () => {
    try {
      await api.post('/backup-schedules', {
        ...scheduleForm,
        includes: scheduleForm.includes ? scheduleForm.includes.split(',').map(s => s.trim()) : null,
        excludes: scheduleForm.excludes ? scheduleForm.excludes.split(',').map(s => s.trim()) : null,
      });

      toast({
        title: 'Success',
        description: 'Backup schedule created',
      });

      setScheduleDialogOpen(false);
      setScheduleForm({
        name: '',
        type: 'full',
        frequency: 'daily',
        scheduled_time: '02:00',
        scheduled_days: [],
        is_active: true,
        includes: '',
        excludes: '',
        disk: 'local',
        encrypt: false,
        compress: true,
        retention_days: 30,
      });

      loadData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create schedule',
        variant: 'destructive',
      });
    }
  };

  const downloadBackup = async (backup: Backup) => {
    try {
      const response = await api.get(`/backups/${backup.id}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${backup.name}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download backup',
        variant: 'destructive',
      });
    }
  };

  const deleteBackup = async (backup: Backup) => {
    if (!confirm('Are you sure you want to delete this backup?')) return;

    try {
      await api.delete(`/backups/${backup.id}`);
      toast({
        title: 'Success',
        description: 'Backup deleted successfully',
      });
      loadData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete backup',
        variant: 'destructive',
      });
    }
  };

  const restoreBackup = async (backup: Backup, validateOnly = false) => {
    try {
      const response = await api.post(`/backups/${backup.id}/restore`, {
        validate_only: validateOnly,
        rollback_on_error: true,
      });

      toast({
        title: validateOnly ? 'Validation Complete' : 'Restore Complete',
        description: response.data.message,
        variant: response.data.success ? 'default' : 'destructive',
      });

      if (!validateOnly) {
        loadData();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to restore backup',
        variant: 'destructive',
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      completed: 'default',
      failed: 'destructive',
      running: 'secondary',
      pending: 'outline',
    };

    return (
      <Badge variant={variants[status] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Backup Management</h1>
        <div className="flex gap-2">
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Backup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Backup</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="backup-name">Name</Label>
                  <Input
                    id="backup-name"
                    value={backupForm.name}
                    onChange={(e) => setBackupForm({ ...backupForm, name: e.target.value })}
                    placeholder="Backup name"
                  />
                </div>
                <div>
                  <Label htmlFor="backup-type">Type</Label>
                  <Select value={backupForm.type} onValueChange={(value) => setBackupForm({ ...backupForm, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Backup</SelectItem>
                      <SelectItem value="incremental">Incremental Backup</SelectItem>
                      <SelectItem value="database">Database Only</SelectItem>
                      <SelectItem value="file_system">Files Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="backup-disk">Storage</Label>
                  <Select value={backupForm.disk} onValueChange={(value) => setBackupForm({ ...backupForm, disk: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="local">Local Storage</SelectItem>
                      <SelectItem value="s3">AWS S3</SelectItem>
                      <SelectItem value="google">Google Cloud</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="encrypt"
                    checked={backupForm.encrypt}
                    onCheckedChange={(checked) => setBackupForm({ ...backupForm, encrypt: checked as boolean })}
                  />
                  <Label htmlFor="encrypt">Encrypt backup</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="compress"
                    checked={backupForm.compress}
                    onCheckedChange={(checked) => setBackupForm({ ...backupForm, compress: checked as boolean })}
                  />
                  <Label htmlFor="compress">Compress backup</Label>
                </div>
                <div>
                  <Label htmlFor="includes">Include Paths (comma-separated)</Label>
                  <Input
                    id="includes"
                    value={backupForm.includes}
                    onChange={(e) => setBackupForm({ ...backupForm, includes: e.target.value })}
                    placeholder="e.g., app/, storage/"
                  />
                </div>
                <div>
                  <Label htmlFor="excludes">Exclude Paths (comma-separated)</Label>
                  <Input
                    id="excludes"
                    value={backupForm.excludes}
                    onChange={(e) => setBackupForm({ ...backupForm, excludes: e.target.value })}
                    placeholder="e.g., node_modules/, .git/"
                  />
                </div>
                <Button onClick={createBackup} className="w-full">
                  Create Backup
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Schedule Backup
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Backup Schedule</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="schedule-name">Name</Label>
                    <Input
                      id="schedule-name"
                      value={scheduleForm.name}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                      placeholder="Schedule name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="schedule-type">Type</Label>
                    <Select value={scheduleForm.type} onValueChange={(value) => setScheduleForm({ ...scheduleForm, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full">Full Backup</SelectItem>
                        <SelectItem value="incremental">Incremental Backup</SelectItem>
                        <SelectItem value="database">Database Only</SelectItem>
                        <SelectItem value="file_system">Files Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select value={scheduleForm.frequency} onValueChange={(value) => setScheduleForm({ ...scheduleForm, frequency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="scheduled-time">Time</Label>
                    <Input
                      id="scheduled-time"
                      type="time"
                      value={scheduleForm.scheduled_time}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_time: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="retention">Retention (days)</Label>
                  <Input
                    id="retention"
                    type="number"
                    value={scheduleForm.retention_days}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, retention_days: parseInt(e.target.value) })}
                  />
                </div>
                <Button onClick={createSchedule} className="w-full">
                  Create Schedule
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Backups</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total_backups || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.successful_backups || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{statistics.failed_backups || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Schedules</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.active_schedules || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="backups" className="space-y-4">
        <TabsList>
          <TabsTrigger value="backups">Backups</TabsTrigger>
          <TabsTrigger value="schedules">Schedules</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="backups" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup Files</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell className="font-medium">{backup.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{backup.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(backup.status)}
                          {getStatusBadge(backup.status)}
                        </div>
                      </TableCell>
                      <TableCell>{formatFileSize(backup.size || 0)}</TableCell>
                      <TableCell>{new Date(backup.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {backup.status === 'completed' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => downloadBackup(backup)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedBackup(backup);
                                  setRestoreDialogOpen(true);
                                }}
                              >
                                <Play className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteBackup(backup)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup Schedules</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Next Run</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedules.map((schedule) => (
                    <TableRow key={schedule.id}>
                      <TableCell className="font-medium">{schedule.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{schedule.type}</Badge>
                      </TableCell>
                      <TableCell>{schedule.frequency}</TableCell>
                      <TableCell>
                        {schedule.next_run_at ? new Date(schedule.next_run_at).toLocaleString() : 'Not scheduled'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={schedule.is_active ? 'default' : 'secondary'}>
                          {schedule.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Operation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Executed At</TableHead>
                    <TableHead>User</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.slice(0, 50).map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Badge variant="outline">{item.operation}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(item.status)}
                          {getStatusBadge(item.status)}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{item.message}</TableCell>
                      <TableCell>{new Date(item.executed_at).toLocaleString()}</TableCell>
                      <TableCell>{item.user?.name || 'System'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Restore Dialog */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore Backup</DialogTitle>
          </DialogHeader>
          {selectedBackup && (
            <div className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Restoring a backup will overwrite current data. This action cannot be undone.
                </AlertDescription>
              </Alert>
              <div>
                <p className="font-medium">Backup: {selectedBackup.name}</p>
                <p className="text-sm text-muted-foreground">
                  Created: {new Date(selectedBackup.created_at).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  Size: {formatFileSize(selectedBackup.size || 0)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => restoreBackup(selectedBackup, true)}
                >
                  Validate Only
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => restoreBackup(selectedBackup, false)}
                >
                  Restore Backup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Backups;