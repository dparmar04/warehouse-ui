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
            icon={<ShieldOutlinedIcon style={{ fontSize: 13, color: '#b91c1c' }} />}
            label="ADMIN"
            sx={{
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.04em',
              bgcolor: '#fef2f2',
              color: '#b91c1c',
              border: '1px solid #fecaca',
              height: 24,
            }}
          />
        );
      case 'AUDITOR':
        return (
          <Chip
            className="badge badge-auditor"
            size="small"
            icon={<AssignmentIndOutlinedIcon style={{ fontSize: 13, color: '#b45309' }} />}
            label="AUDITOR"
            sx={{
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.04em',
              bgcolor: '#fffbeb',
              color: '#b45309',
              border: '1px solid #fde68a',
              height: 24,
            }}
          />
        );
      case 'TECHNICIAN':
        return (
          <Chip
            className="badge badge-technician"
            size="small"
            icon={<BuildCircleOutlinedIcon style={{ fontSize: 13, color: '#1d4ed8' }} />}
            label="TECHNICIAN"
            sx={{
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.04em',
              bgcolor: '#eff6ff',
              color: '#1d4ed8',
              border: '1px solid #bfdbfe',
              height: 24,
            }}
          />
        );
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: '#ffffff',
        borderBottom: '1px solid #e4e4e7',
        color: '#09090b',
      }}
    >
      <Toolbar
        sx={{
          maxWidth: 1240,
          width: '100%',
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          justifyContent: 'space-between',
          minHeight: '60px !important',
          height: 60,
        }}
      >
        {/* Brand & Desktop Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3.5 }}>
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
                width: 32,
                height: 32,
                borderRadius: '7px',
                bgcolor: '#09090b',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Inventory2OutlinedIcon sx={{ fontSize: 18 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '0.98rem', letterSpacing: '-0.015em', color: '#09090b' }}>
              WMS Floor Control
            </Typography>
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.75 }}>
            <Button
              component={Link}
              to="/"
              className={`nav-link ${isActive('/') ? 'nav-link-active' : ''}`}
              startIcon={<GridViewRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                color: isActive('/') ? '#09090b' : '#71717a',
                bgcolor: isActive('/') ? '#f4f4f5' : 'transparent',
                fontWeight: isActive('/') ? 600 : 500,
                fontSize: '0.85rem',
                px: 1.5,
                py: 0.65,
                borderRadius: '6px',
                '&:hover': { bgcolor: '#f4f4f5', color: '#09090b' },
              }}
            >
              Warehouse Map
            </Button>

            <Button
              component={Link}
              to="/shuttle"
              className={`nav-link ${isActive('/shuttle') ? 'nav-link-active' : ''}`}
              startIcon={<PrecisionManufacturingRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                color: isActive('/shuttle') ? '#09090b' : '#71717a',
                bgcolor: isActive('/shuttle') ? '#f4f4f5' : 'transparent',
                fontWeight: isActive('/shuttle') ? 600 : 500,
                fontSize: '0.85rem',
                px: 1.5,
                py: 0.65,
                borderRadius: '6px',
                '&:hover': { bgcolor: '#f4f4f5', color: '#09090b' },
              }}
            >
              Shuttle Status
            </Button>

            {canViewAudits && (
              <Button
                component={Link}
                to="/dashboard"
                className={`nav-link ${isActive('/dashboard') ? 'nav-link-active' : ''}`}
                startIcon={<AssessmentOutlinedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  color: isActive('/dashboard') ? '#09090b' : '#71717a',
                  bgcolor: isActive('/dashboard') ? '#f4f4f5' : 'transparent',
                  fontWeight: isActive('/dashboard') ? 600 : 500,
                  fontSize: '0.85rem',
                  px: 1.5,
                  py: 0.65,
                  borderRadius: '6px',
                  '&:hover': { bgcolor: '#f4f4f5', color: '#09090b' },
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
                startIcon={<ManageAccountsOutlinedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  color: isActive('/admin/users') ? '#09090b' : '#71717a',
                  bgcolor: isActive('/admin/users') ? '#f4f4f5' : 'transparent',
                  fontWeight: isActive('/admin/users') ? 600 : 500,
                  fontSize: '0.85rem',
                  px: 1.5,
                  py: 0.65,
                  borderRadius: '6px',
                  '&:hover': { bgcolor: '#f4f4f5', color: '#09090b' },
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
              <Typography className="user-name" sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#27272a', display: { xs: 'none', sm: 'block' } }}>
                {user.username}
              </Typography>
              {getRoleChip()}
              <Button
                onClick={logout}
                variant="outlined"
                size="small"
                startIcon={<LogoutRoundedIcon sx={{ fontSize: 15 }} />}
                sx={{
                  borderColor: '#e4e4e7',
                  color: '#52525b',
                  fontSize: '0.8rem',
                  px: 1.25,
                  py: 0.4,
                  borderRadius: '6px',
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
            sx={{ display: { xs: 'inline-flex', md: 'none' }, color: '#71717a' }}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </IconButton>
        </Box>
      </Toolbar>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', p: 2, borderTop: '1px solid #e4e4e7', bgcolor: '#ffffff', gap: 0.75 }}>
          <Button
            component={Link}
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            startIcon={<GridViewRoundedIcon sx={{ fontSize: 18 }} />}
            sx={{ justifyContent: 'flex-start', color: isActive('/') ? '#09090b' : '#71717a', bgcolor: isActive('/') ? '#f4f4f5' : 'transparent', borderRadius: '6px' }}
          >
            Warehouse Map
          </Button>
          <Button
            component={Link}
            to="/shuttle"
            onClick={() => setMobileMenuOpen(false)}
            startIcon={<PrecisionManufacturingRoundedIcon sx={{ fontSize: 18 }} />}
            sx={{ justifyContent: 'flex-start', color: isActive('/shuttle') ? '#09090b' : '#71717a', bgcolor: isActive('/shuttle') ? '#f4f4f5' : 'transparent', borderRadius: '6px' }}
          >
            Shuttle Status
          </Button>
          {canViewAudits && (
            <Button
              component={Link}
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              startIcon={<AssessmentOutlinedIcon sx={{ fontSize: 18 }} />}
              sx={{ justifyContent: 'flex-start', color: isActive('/dashboard') ? '#09090b' : '#71717a', bgcolor: isActive('/dashboard') ? '#f4f4f5' : 'transparent', borderRadius: '6px' }}
            >
              Auditor Dashboard
            </Button>
          )}
          {isAdmin && (
            <Button
              component={Link}
              to="/admin/users"
              onClick={() => setMobileMenuOpen(false)}
              startIcon={<ManageAccountsOutlinedIcon sx={{ fontSize: 18 }} />}
              sx={{ justifyContent: 'flex-start', color: isActive('/admin/users') ? '#09090b' : '#71717a', bgcolor: isActive('/admin/users') ? '#f4f4f5' : 'transparent', borderRadius: '6px' }}
            >
              User Management
            </Button>
          )}
        </Box>
      )}
    </AppBar>
  );
};
