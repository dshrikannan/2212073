import React from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { Alert, Button, Card, CardContent, CircularProgress, Stack, Typography } from "@mui/material";
import { findLink, isExpired, updateLink } from "../lib/storage";
import { useLogger } from "../lib/logger";

export default function RedirectPage() {
  const { code } = useParams();
  const { add: log } = useLogger();
  const [state, setState] = React.useState({ loading: true, error: "", link: null });

  React.useEffect(() => {
    // simulate client-side redirect handler
    const link = findLink(code);
    if (!link) {
      log("error", "Redirect: code not found", { code });
      setState({ loading: false, error: "Short link not found.", link: null });
      return;
    }
    if (isExpired(link)) {
      log("warn", "Redirect: link expired", { code, expireAt: link.expireAt });
      setState({ loading: false, error: "This short link has expired.", link });
      return;
    }

    // record click analytics BEFORE navigating away
    const click = {
      ts: new Date().toISOString(),
      source: document.referrer || "direct",
      geo: Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown" // coarse-grained
    };
    link.clicks = Array.isArray(link.clicks) ? [...link.clicks, click] : [click];
    updateLink(link);
    log("info", "Redirect: click recorded", { code, click });

    // navigate
    window.location.replace(link.longUrl);
  }, [code, log]);

  if (state.loading) {
    return (
      <Stack alignItems="center" mt={8} spacing={2}>
        <CircularProgress />
        <Typography>Redirecting…</Typography>
      </Stack>
    );
  }

  return (
    <Stack alignItems="center" mt={8}>
      <Card>
        <CardContent>
          <Stack spacing={2} sx={{ minWidth: 320 }}>
            <Alert severity="error">{state.error}</Alert>
            <Button variant="contained" component={RouterLink} to="/">Create a new short link</Button>
            <Button component={RouterLink} to="/stats">View stats</Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
