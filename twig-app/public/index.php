<?php
// Simple front controller that uses Twig to render templates.
// Requires `composer install` to install twig/twig

require_once __DIR__ . '/../vendor/autoload.php';

$loader = new \Twig\Loader\FilesystemLoader(__DIR__ . '/../templates');
$twig = new \Twig\Environment($loader, [
    'cache' => false,
]);

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
// normalize
$path = rtrim($path, '/') ?: '/';

try {
    switch ($path) {
        case '/':
            echo $twig->render('home.twig');
            break;
        case '/auth/login':
            echo $twig->render('auth_login.twig');
            break;
        case '/auth/signup':
            echo $twig->render('auth_signup.twig');
            break;
        case '/dashboard':
            echo $twig->render('dashboard.twig');
            break;
        case '/tickets':
            echo $twig->render('tickets.twig');
            break;
        default:
            // try to serve static files from public
            http_response_code(404);
            echo $twig->render('404.twig', ['path' => $path]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo "<h1>Server error</h1><pre>" . htmlspecialchars($e->getMessage()) . "</pre>";
}

?>