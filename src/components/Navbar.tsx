import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import PrecisionManufacturingRoundedIcon from '@mui/icons-material/PrecisionManufacturingRounded';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import BuildCircleOutlinedIcon from '@mui/icons-material/BuildCircleOutlined';

export const Navbar: React.FC = () => {
  const { user, logout, isAdmin, canViewAudits } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const getRoleChip = () => {
    if (!user) return null;
    switch (user.role) {
      case 'ADMIN':
        return (
          <Chip
            className="badge badge-admin"
            size="small"
            icon={<ShieldOutlinedIcon style={{ fontSize: 14 }} />}
            label="Admin"
            color="error"
            variant="outlined"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          />
        );
      case 'AUDITOR':
        return (
          <Chip
            className="badge badge-auditor"
            size="small"
            icon={<AssignmentIndOutlinedIcon style={{ fontSize: 14 }} />}
            label="Auditor"
            color="warning"
            variant="outlined"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          />
        );
      case 'TECHNICIAN':
        return (
          <Chip
            className="badge badge-technician"
            size="small"
            icon={<BuildCircleOutlinedIcon style={{ fontSize: 14 }} />}
            label="Technician"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          />
        );
    }
  };

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#ffffff', borderBottom: '1px solid #e2e8f0', color: '#0f172a' }}>
      <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto', px: { xs: 2, sm: 3 }, justifyContent: 'space-between', minHeight: 64 }}>
        {/* Brand & Left Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                bgcolor: 'primary.light',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Inventory2OutlinedIcon />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em' }}>
              WMS Floor Control
            </Typography>
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
            <Button
              component={Link}
              to="/"
              className={`nav-link ${isActive('/') ? 'nav-link-active' : ''}`}
              startIcon={<GridViewRoundedIcon />}
              sx={{
                color: isActive('/') ? 'primary.main' : 'text.secondary',
                bgcolor: isActive('/') ? 'primary.light' : 'transparent',
                fontWeight: isActive('/') ? 700 : 500,
                '&:hover': { bgcolor: isActive('/') ? 'primary.light' : '#f1f5f9' },
              }}
            >
              Warehouse Map
            </Button>

            <Button
              component={Link}
              to="/shuttle"
              className={`nav-link ${isActive('/shuttle') ? 'nav-link-active' : ''}`}
              startIcon={<PrecisionManufacturingRoundedIcon />}
              sx={{
                color: isActive('/shuttle') ? 'primary.main' : 'text.secondary',
                bgcolor: isActive('/shuttle') ? 'primary.light' : 'transparent',
                fontWeight: isActive('/shuttle') ? 700 : 500,
                '&:hover': { bgcolor: isActive('/shuttle') ? 'primary.light' : '#f1f5f9' },
              }}
            >
              Shuttle Status
            </Button>

            {canViewAudits && (
              <Button
                component={Link}
                to="/dashboard"
                className={`nav-link ${isActive('/dashboard') ? 'nav-link-active' : ''}`}
                startIcon={<AssessmentOutlinedIcon />}
                sx={{
                  color: isActive('/dashboard') ? 'primary.main' : 'text.secondary',
                  bgcolor: isActive('/dashboard') ? 'primary.light' : 'transparent',
                  fontWeight: isActive('/dashboard') ? 700 : 500,
                  '&:hover': { bgcolor: isActive('/dashboard') ? 'primary.light' : '#f1f5f9' },
                }}
              >
                Auditor Dashboard
              </Button>
            )}

            {isAdmin && (
              <Button
                component={Link}
                to="/admin/users"
                className={`nav-link ${isActive('/admin/users') ? 'nav-link-active' : ''}`}
                startIcon={<ManageAccountsOutlinedIcon />}
                sx={{
                  color: isActive('/admin/users') ? 'primary.main' : 'text.secondary',
                  bgcolor: isActive('/admin/users') ? 'primary.light' : 'transparent',
                  fontWeight: isActive('/admin/users') ? 700 : 500,
                  '&:hover': { bgcolor: isActive('/admin/users') ? 'primary.light' : '#f1f5f9' },
                }}
              >
                User Management
              </Button>
            )}
          </Box>
        </Box>

        {/* User Session & Logout */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Typography className="user-name" sx={{ fontWeight: 600, fontSize: '0.875rem', display: { xs: 'none', sm: 'block' } }}>
                {user.username}
              </Typography>
              {getRoleChip()}
              <Button
                onClick={logout}
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<LogoutRoundedIcon fontSize="small" />}
                sx={{
                  borderColor: '#e2e8f0',
                  color: 'text.secondary',
                  '&:hover': { borderColor: '#fca5a5', bgcolor: '#fef2f2', color: '#dc2626' },
                }}
              >
                Sign Out
              </Button>
            </Box>
          )}

          <IconButton
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-btn"
            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </IconButton>
        </Box>
      </Toolbar>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', p: 2, borderTop: '1px solid #e2e8f0', bgcolor: '#ffffff', gap: 1 }}>
          <Button
            component={Link}
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            startIcon={<GridViewRoundedIcon />}
            sx={{ justifyContent: 'flex-start', color: isActive('/') ? 'primary.main' : 'text.primary', bgcolor: isActive('/') ? 'primary.light' : 'transparent' }}
          >
            Warehouse Map
          </Button>
          <Button
            component={Link}
            to="/shuttle"
            onClick={() => setMobileMenuOpen(false)}
            startIcon={<PrecisionManufacturingRoundedIcon />}
            sx={{ justifyContent: 'flex-start', color: isActive('/shuttle') ? 'primary.main' : 'text.primary', bgcolor: isActive('/shuttle') ? 'primary.light' : 'transparent' }}
          >
            Shuttle Status
          </Button>
          {canViewAudits && (
            <Button
              component={Link}
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              startIcon={<AssessmentOutlinedIcon />}
              sx={{ justifyContent: 'flex-start', color: isActive('/dashboard') ? 'primary.main' : 'text.primary', bgcolor: isActive('/dashboard') ? 'primary.light' : 'transparent' }}
            >
              Auditor Dashboard
            </Button>
          )}
          {isAdmin && (
            <Button
              component={Link}
              to="/admin/users"
              onClick={() => setMobileMenuOpen(false)}
              startIcon={<ManageAccountsOutlinedIcon />}
              sx={{ justifyContent: 'flex-start', color: isActive('/admin/users') ? 'primary.main' : 'text.primary', bgcolor: isActive('/admin/users') ? 'primary.light' : 'transparent' }}
            >
              User Management
            </Button>
          )}
        </Box>
      )}
    </AppBar>
  );
};
