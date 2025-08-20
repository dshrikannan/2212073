import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Typography, Container, Button, Stack } from "@mui/material";
import ShortenerPage from "./pages/ShortenerPage";
import StatsPage from "./pages/StatsPage";
import RedirectPage from "./pages/RedirectPage";
import { LoggerProvider, LogPanel } from "./lib/logger";

export default function App() {
  return (
    <LoggerProvider>
      <AppBar position="static">
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            React URL Shortener
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button color="inherit" component={Link} to="/">Shorten</Button>
            <Button color="inherit" component={Link} to="/stats">Stats</Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 3 }}>
        <Routes>
          {}
          <Route path="/" element={<ShortenerPage />} />
          <Route path="/stats" element={<StatsPage />} />

          {}
          <Route path=":code" element={<RedirectPage />} />

          {}
          <Route path="*" element={<ShortenerPage />} />
        </Routes>
      </Container>

      {}
      <LogPanel />
    </LoggerProvider>
  );
}
