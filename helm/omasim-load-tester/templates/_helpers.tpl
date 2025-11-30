{{- define "omasim-load-tester.name" -}}
omasim-load-tester
{{- end }}

{{- define "omasim-load-tester.fullname" -}}
{{ include "omasim-load-tester.name" . }}
{{- end }}
