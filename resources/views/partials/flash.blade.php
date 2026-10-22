@if (session('status'))
    <div class="rr-alert rr-alert-ok" role="status"><i class="bi bi-check2-circle"></i><span>{{ session('status') }}</span></div>
@endif
@if (session('chat_error'))
    <div class="rr-alert rr-alert-err" role="alert"><i class="bi bi-exclamation-triangle"></i><span>{{ session('chat_error') }}</span></div>
@endif
