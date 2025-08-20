import React from "react";
import {
  Alert, Button, Card, CardActions, CardContent, Divider, Grid, Snackbar, Stack, Typography, IconButton, Tooltip
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import UrlRow from "../components/UrlRow";
import { CODE_REGEX, DEFAULT_VALID_MIN, isValidUrl, loadLinks, upsertLink } from "../lib/storage";
import { useLogger } from "../lib/logger";

export default function ShortenerPage() {
  const { add: log } = useLogger();
  const [rows, setRows] = React.useState(() =>
    Array.from({ length: 5 }, () => ({ url: "", validity: "", code: "" }))
  );
  const [errors, setErrors] = React.useState({});
  const [created, setCreated] = React.useState([]);
  const [snack, setSnack] = React.useState("");

  const handleChange = (i, field, value) => {
    setRows(prev => prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));
  };

  const validateRow = (row, existingMap) => {
    const err = {};
    if (!row.url || !isValidUrl(row.url)) err.url = "Enter a valid URL";
    if (row.validity !== "" && (!/^[0-9]+$/.test(String(row.validity)) || Number(row.validity) <= 0)) {
      err.validity = "Validity must be a positive integer (minutes)";
    }
    if (row.code) {
      if (!CODE_REGEX.test(row.code)) err.code = "3–20 chars (A–Z a–z 0–9 _ -)";
      if (existingMap[row.code]) err.code = "Shortcode already in use";
    }
    return err;
  };

  const handleShorten = () => {
    const existing = loadLinks();
    const newErrors = {};
    let any = false;

    rows.forEach((row, idx) => {
      if (!row.url.trim()) return;
      any = true;
      newErrors[idx] = validateRow(row, existing);
    });
    setErrors(newErrors);

    if (!any) {
      setSnack("Enter at least one URL");
      log("warn", "Shorten attempt with empty rows");
      return;
    }
    // stop if any errors
    const hasErr = Object.values(newErrors).some(obj => Object.keys(obj).length > 0);
    if (hasErr) {
      log("error", "Validation failed on shorten", { newErrors });
      return;
    }

    const newlyCreated = [];
    rows.forEach(row => {
      if (!row.url.trim()) return;
      const mins = row.validity ? Number(row.validity) : DEFAULT_VALID_MIN;
      const rec = upsertLink({ code: row.code.trim() || undefined, longUrl: row.url.trim(), validityMins: mins });
      newlyCreated.push(rec);
      log("info", "Short URL created", { code: rec.code, longUrl: rec.longUrl, expireAt: rec.expireAt });
    });

    setCreated(newlyCreated);
    setSnack(`${newlyCreated.length} short link(s) created`);
  };

  const shortUrl = (code) => `${window.location.origin}/${code}`;

  const copy = async (text) => {
    await navigator.clipboard.writeText(text);
    setSnack("Copied to clipboard");
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>Shorten up to 5 URLs</Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack spacing={2}>
            {rows.map((row, i) => (
              <UrlRow key={i} idx={i} value={row} error={errors[i]} onChange={handleChange} />
            ))}
          </Stack>
        </CardContent>
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button variant="contained" onClick={handleShorten}>Create Short Links</Button>
        </CardActions>
      </Card>

      {created.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Created Links</Typography>
            <Divider sx={{ mb: 1 }} />
            <Grid container spacing={2}>
              {created.map(link => (
                <Grid key={link.code} item xs={12} md={6}>
                  <Stack spacing={0.5} sx={{ p: 1, border: "1px solid #eee", borderRadius: 2 }}>
                    <Typography><b>Short:</b> {shortUrl(link.code)}{" "}
                      <Tooltip title="Copy">
                        <IconButton size="small" onClick={() => copy(shortUrl(link.code))}><ContentCopyIcon fontSize="inherit" /></IconButton>
                      </Tooltip>
                    </Typography>
                    <Typography variant="body2"><b>Original:</b> {link.longUrl}</Typography>
                    <Typography variant="body2"><b>Created:</b> {new Date(link.createdAt).toLocaleString()}</Typography>
                    <Typography variant="body2"><b>Expires:</b> {new Date(link.expireAt).toLocaleString()}</Typography>
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      <Snackbar open={!!snack} onClose={() => setSnack("")} autoHideDuration={2500}>
        <Alert severity="info" onClose={() => setSnack("")}>{snack}</Alert>
      </Snackbar>
    </Stack>
  );
}