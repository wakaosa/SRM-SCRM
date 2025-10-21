import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Business as BusinessIcon,
  ShoppingCart as ShoppingCartIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import api from '../services/api';
import { DashboardData } from '../types';

const StatCard = ({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}) => (
  <Card>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography color="text.secondary" gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h4">{value}</Typography>
        </Box>
        <Box
          sx={{
            bgcolor: `${color}.lighter`,
            color: `${color}.main`,
            p: 2,
            borderRadius: 2,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await api.get<{ data: DashboardData }>('/dashboard/summary');
      return response.data.data;
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">ダッシュボード情報の読み込みに失敗しました</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        ダッシュボード
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="総サプライヤー数"
            value={data?.suppliers.total || 0}
            icon={<BusinessIcon />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="稼働中サプライヤー"
            value={data?.suppliers.active || 0}
            icon={<TrendingUpIcon />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="総発注数"
            value={data?.purchaseOrders.total || 0}
            icon={<ShoppingCartIcon />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="今月の発注"
            value={data?.purchaseOrders.thisMonth || 0}
            icon={<ShoppingCartIcon />}
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              リスク分布
            </Typography>
            {data?.risks.distribution.map((item) => (
              <Box key={item.overallRiskLevel} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">{item.overallRiskLevel}</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {item._count}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              ハイリスクサプライヤー
            </Typography>
            {data?.risks.highRisk && data.risks.highRisk.length > 0 ? (
              data.risks.highRisk.map((supplier: any) => (
                <Box key={supplier.id} sx={{ mb: 2, pb: 2, borderBottom: '1px solid #eee' }}>
                  <Typography variant="body1" fontWeight="bold">
                    {supplier.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {supplier.code} - {supplier.category}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                ハイリスクサプライヤーはありません
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              近日中の納品予定
            </Typography>
            {data?.upcomingDeliveries && data.upcomingDeliveries.length > 0 ? (
              <Box>
                {data.upcomingDeliveries.map((delivery: any) => (
                  <Box key={delivery.id} sx={{ mb: 2, pb: 2, borderBottom: '1px solid #eee' }}>
                    <Typography variant="body1">
                      {delivery.deliveryNumber} - {delivery.purchaseOrder?.supplier?.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      予定日: {new Date(delivery.scheduledDate).toLocaleDateString('ja-JP')} |
                      数量: {delivery.quantity} | ステータス: {delivery.status}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                近日中の納品予定はありません
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
