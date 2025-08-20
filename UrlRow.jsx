import React from "react";
import { Grid, TextField } from "@mui/material";

export default function UrlRow({ idx, value, error, onChange }) {
  const handle = (field) => (e) => onChange(idx, field, e.target.value);

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <TextField
          fullWidth label={`Long URL #${idx + 1}`}
          value={value.url}
          onChange={handle("url")}
          error={!!error?.url}
          helperText={error?.url}
          placeholder="https://example.com/very/long/url"
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <TextField
          fullWidth label="Validity (minutes) – optional"
          value={value.validity}
          onChange={handle("validity")}
          error={!!error?.validity}
          helperText={error?.validity}
          inputProps={{ inputMode: "numeric" }}
          placeholder="30"
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <TextField
          fullWidth label="Custom shortcode – optional"
          value={value.code}
          onChange={handle("code")}
          error={!!error?.code}
          helperText={error?.code}
          placeholder="my-link-1"
        />
      </Grid>
    </Grid>
  );
}
