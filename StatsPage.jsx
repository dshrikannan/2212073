import React from "react";
import {
  Card, CardContent, Divider, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Stack, IconButton, Tooltip, Collapse, Button
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { loadLinks } from "../lib/storage";
import { useLogger } from "../lib/logger";

export default function StatsPage() {
  const { add: log } = useLogger();
  const [data, setData] = React.useState(() => loadLinks());
  const [open, setOpen] = React.useState({});

  const refresh = () => {
    setData(loadLinks());
    log("info", "Stats refreshed");
  };
  const rows = Object.values(data).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const shortUrl = (code) => `${window.location.origin}/${code}`;

  const copy = async (text) => {
    await navigator.clipboard.writeText(text);
    log("info", "Copied short URL", { text });
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5">Short Links – Statistics</Typography>
        <Button onClick={refresh}>Refresh</Button>
      </Stack>

      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Short URL</TableCell>
                  <TableCell>Original URL</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Expires</TableCell>
                  <TableCell align="right">Total Clicks</TableCell>
                  <TableCell align="center">Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map(link => {
                  const isOpen = !!open[link.code];
                  return (
                    <React.Fragment key={link.code}>
                      <TableRow hover>
                        <TableCell>
                          {shortUrl(link.code)}{" "}
                          <Tooltip title="Copy">
                            <IconButton size="small" onClick={() => copy(shortUrl(link.code))}>
                              <ContentCopyIcon fontSize="inherit" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis" }}>
                          {link.longUrl}
                        </TableCell>
                        <TableCell>{new Date(link.createdAt).toLocaleString()}</TableCell>
                        <TableCell>{new Date(link.expireAt).toLocaleString()}</TableCell>
                        <TableCell align="right">{(link.clicks || []).length}</TableCell>
                        <TableCell align="center">
                          <IconButton onClick={() => setOpen(prev => ({ ...prev, [link.code]: !isOpen }))}>
                            {isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </IconButton>
                        </TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell colSpan={6} sx={{ p: 0, border: 0 }}>
                          <Collapse in={isOpen} timeout="auto" unmountOnExit>
                            <Divider />
                            <Typography variant="subtitle2" sx={{ p: 1.5 }}>Click Details</Typography>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>#</TableCell>
                                  <TableCell>Timestamp</TableCell>
                                  <TableCell>Source</TableCell>
                                  <TableCell>Coarse Geo</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {(link.clicks || []).map((c, idx) => (
                                  <TableRow key={idx}>
                                    <TableCell>{idx + 1}</TableCell>
                                    <TableCell>{new Date(c.ts).toLocaleString()}</TableCell>
                                    <TableCell>{c.source || "direct"}</TableCell>
                                    <TableCell>{c.geo || "unknown"}</TableCell>
                                  </TableRow>
                                ))}
                                {(link.clicks || []).length === 0 && (
                                  <TableRow><TableCell colSpan={4}>No clicks yet.</TableCell></TableRow>
                                )}
                              </TableBody>
                            </Table>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  );
                })}
                {rows.length === 0 && (
                  <TableRow><TableCell colSpan={6}>No short links yet.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Stack>
  );
}
