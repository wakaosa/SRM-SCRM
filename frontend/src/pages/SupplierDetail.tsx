import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Divider,
} from '@mui/material';
import { supplierService } from '../services/supplier.service';

export default function SupplierDetail() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ['supplier', id],
    queryFn: async () => {
      if (!id) throw new Error('Supplier ID is required');
      return await supplierService.getById(id);
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data?.data) {
    return <Alert severity="error">サプライヤー情報の読み込みに失敗しました</Alert>;
  }

  const supplier = data.data;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        サプライヤー詳細
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              基本情報
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  コード
                </Typography>
                <Typography variant="body1">{supplier.code}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  名称
                </Typography>
                <Typography variant="body1">{supplier.name}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  カテゴリー
                </Typography>
                <Typography variant="body1">{supplier.category}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  ステータス
                </Typography>
                <Chip label={supplier.status} size="small" color="success" />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  住所
                </Typography>
                <Typography variant="body1">
                  〒{supplier.postalCode} {supplier.address}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  電話番号
                </Typography>
                <Typography variant="body1">{supplier.phone || '-'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  メールアドレス
                </Typography>
                <Typography variant="body1">{supplier.email || '-'}</Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                評価
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  総合評価
                </Typography>
                <Typography variant="h4">
                  {supplier.rating ? Number(supplier.rating).toFixed(2) : '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  品質
                </Typography>
                <Typography variant="h6">
                  {supplier.qualityRating ? Number(supplier.qualityRating).toFixed(2) : '-'}
                </Typography>
              </Box>
              <Box sx={{ mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  納期
                </Typography>
                <Typography variant="h6">
                  {supplier.deliveryRating ? Number(supplier.deliveryRating).toFixed(2) : '-'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  価格
                </Typography>
                <Typography variant="h6">
                  {supplier.priceRating ? Number(supplier.priceRating).toFixed(2) : '-'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
