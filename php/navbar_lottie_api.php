<?php
/**
 * Configuracion publica de la animacion Lottie del navbar.
 */

require_once __DIR__ . '/admin_helper.php';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$settingsFile = ADMIN_STORAGE_DIR . '/navbar_lottie.json';
$defaultSettings = [
    'active' => false,
    'animation_url_top' => '',
    'animation_url_scrolled' => '',
];

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($method === 'GET') {
    $stored = admin_read_json_file($settingsFile, $defaultSettings);
    $settings = is_array($stored) ? array_merge($defaultSettings, $stored) : $defaultSettings;
    $settings['active'] = !empty($settings['active']);
    $legacyUrl = trim((string) ($settings['animation_url'] ?? ''));
    $settings['animation_url_top'] = (string) ($settings['animation_url_top'] ?: $legacyUrl);
    $settings['animation_url_scrolled'] = (string) ($settings['animation_url_scrolled'] ?: $legacyUrl);
    unset($settings['animation_url']);

    echo json_encode([
        'success' => true,
        'settings' => $settings,
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method !== 'POST') {
    header('Allow: GET, POST, OPTIONS');
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Método no permitido'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!admin_is_authenticated()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Se requiere una sesión de administrador'], JSON_UNESCAPED_UNICODE);
    exit;
}

$payload = json_decode(file_get_contents('php://input'), true);
if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Cuerpo JSON no válido'], JSON_UNESCAPED_UNICODE);
    exit;
}

$animationUrlTop = $payload['animation_url_top'] ?? '';
$animationUrlScrolled = $payload['animation_url_scrolled'] ?? '';
$active = $payload['active'] ?? null;

if (!is_string($animationUrlTop) || !is_string($animationUrlScrolled) || !is_bool($active)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => 'Las URL o el estado activo no son válidos.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$animationUrlTop = trim($animationUrlTop);
$animationUrlScrolled = trim($animationUrlScrolled);

foreach ([$animationUrlTop, $animationUrlScrolled] as $animationUrl) {
    if ($animationUrl !== '') {
        $urlParts = parse_url($animationUrl);
        if (!filter_var($animationUrl, FILTER_VALIDATE_URL) || !is_array($urlParts) || strtolower((string) ($urlParts['scheme'] ?? '')) !== 'https') {
            http_response_code(422);
            echo json_encode(['success' => false, 'error' => 'Ingresa URL HTTPS válidas a los archivos JSON de Lottie.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }
}

if ($active && ($animationUrlTop === '' || $animationUrlScrolled === '')) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => 'Agrega las dos URL de Lottie antes de activar las animaciones.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$settings = [
    'active' => $active,
    'animation_url_top' => $animationUrlTop,
    'animation_url_scrolled' => $animationUrlScrolled,
    'updated_at' => date('c'),
];

if (!admin_write_json_file($settingsFile, $settings)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'No se pudo guardar la configuración del navbar.'], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode([
    'success' => true,
    'settings' => $settings,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
