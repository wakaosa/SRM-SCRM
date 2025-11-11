import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Chip,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Add as AddIcon } from '@mui/icons-material';
import { supplierService } from '../services/supplier.service';
import { SupplierStatus } from '../types';

const statusColors: Record<SupplierStatus, 'success' | 'warning' | 'error' | 'default' | 'info'> = {
  ACTIVE: 'success',
  INACTIVE: 'default',
  SUSPENDED: 'error',
  EVALUATION: 'warning',
  TERMINATED: 'default',
};

const statusLabels: Record<SupplierStatus, string> = {
  ACTIVE: '稼働中',
  INACTIVE: '休止中',
  SUSPENDED: '停止中',
  EVALUATION: '評価中',
  TERMINATED: '終了',
};

export default function Suppliers() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['suppliers', page + 1, pageSize, search, status],
    queryFn: async () => {
      return await supplierService.getAll({
        page: page + 1,
        limit: pageSize,
        search: search || undefined,
        status: status || undefined,
      });
    },
  });

  const columns: GridColDef[] = [
    {
      field: 'code',
      headerName: 'コード',
      width: 120,
    },
    {
      field: 'name',
      headerName: '名称',
      width: 250,
      flex: 1,
    },
    {
      field: 'category',
      headerName: 'カテゴリー',
      width: 150,
    },
    {
      field: 'status',
      headerName: 'ステータス',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={statusLabels[params.value as SupplierStatus]}
          color={statusColors[params.value as SupplierStatus]}
          size="small"
        />
      ),
    },
    {
      field: 'rating',
      headerName: '総合評価',
      width: 120,
      renderCell: (params) => params.value ? `${Number(params.value).toFixed(2)}` : '-',
    },
    {
      field: 'actions',
      headerName: '操作',
      width: 120,
      renderCell: (params) => (
        <Button
          size="small"
          onClick={() => navigate(`/suppliers/${params.row.id}`)}
        >
          詳細
        </Button>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">サプライヤー管理</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/suppliers/new')}
        >
          新規登録
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="検索"
            variant="outlined"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flexGrow: 1 }}
            placeholder="名称またはコードで検索"
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>ステータス</InputLabel>
            <Select
              value={status}
              label="ステータス"
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="">すべて</MenuItem>
              <MenuItem value="ACTIVE">稼働中</MenuItem>
              <MenuItem value="INACTIVE">休止中</MenuItem>
              <MenuItem value="SUSPENDED">停止中</MenuItem>
              <MenuItem value="EVALUATION">評価中</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          データの読み込みに失敗しました
        </Alert>
      )}

      <Paper sx={{ height: 600 }}>
        {/* Cast props to any to avoid DataGrid typing mismatch between MUI versions in build environment */}
        <DataGrid
          {...({
            rows: data?.data || [],
            columns,
            loading: isLoading,
            pagination: true,
            paginationMode: 'server',
            rowCount: data?.pagination?.total || 0,
            page,
            pageSize,
            onPageChange: setPage,
            onPageSizeChange: setPageSize,
            rowsPerPageOptions: [10, 25, 50],
            disableSelectionOnClick: true,
            localeText: {
              noRowsLabel: 'データがありません',
              MuiTablePagination: {
                labelRowsPerPage: '表示件数:',
              },
            },
          } as any)}
        />
      </Paper>
    </Box>
  );
}
