<?php
/**
 * Plugin Name: ATRPoker Trainer – Progreso
 * Description: Guarda el progreso del Trainer Preflop de Cash (entrenamientodecash.atrpoker.com) en cada usuario.
 * Version: 1.0.0
 * Author: ATRPoker
 *
 * Endpoint REST: /wp-json/atrpoker/v1/trainer-progreso
 *   GET  → { "progreso": { ... } | null }
 *   POST → body { "progreso": { ... } }  (reemplaza el progreso guardado)
 *
 * Requiere el plugin "JWT Authentication for WP REST API" activo (el mismo
 * que ya usa atrpoker.com para el login).
 *
 * Instalación (cualquiera de las dos):
 *  a) Plugin: crear la carpeta /wp-content/plugins/atrpoker-trainer-progreso/
 *     y guardar este archivo adentro como atrpoker-trainer-progreso.php.
 *     Después activarlo en Plugins.
 *  b) Plugin "Code Snippets": pegar este código (sin la línea "<?php")
 *     en un snippet nuevo y activarlo.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

const ATRPOKER_TRAINER_META     = 'atrpoker_trainer_progreso';
const ATRPOKER_TRAINER_MAX_BYTES = 262144; // 256 KB

add_action( 'rest_api_init', function () {
    register_rest_route( 'atrpoker/v1', '/trainer-progreso', [
        [
            'methods'             => 'GET',
            'callback'            => 'atrpoker_trainer_get_progreso',
            'permission_callback' => 'is_user_logged_in',
        ],
        [
            'methods'             => 'POST',
            'callback'            => 'atrpoker_trainer_save_progreso',
            'permission_callback' => 'is_user_logged_in',
        ],
    ] );
} );

function atrpoker_trainer_get_progreso(): WP_REST_Response {
    $raw      = get_user_meta( get_current_user_id(), ATRPOKER_TRAINER_META, true );
    $progreso = is_string( $raw ) && $raw !== '' ? json_decode( $raw, true ) : null;

    return new WP_REST_Response( [ 'progreso' => is_array( $progreso ) ? $progreso : null ], 200 );
}

function atrpoker_trainer_save_progreso( WP_REST_Request $request ) {
    $progreso = $request->get_param( 'progreso' );

    if ( ! is_array( $progreso ) || ( $progreso['version'] ?? null ) !== 1 || ! isset( $progreso['historial'] ) || ! is_array( $progreso['historial'] ) ) {
        return new WP_Error( 'invalid_progreso', 'Formato de progreso inválido.', [ 'status' => 400 ] );
    }

    $json = wp_json_encode( $progreso );
    if ( ! $json || strlen( $json ) > ATRPOKER_TRAINER_MAX_BYTES ) {
        return new WP_Error( 'progreso_too_large', 'El progreso es demasiado grande.', [ 'status' => 413 ] );
    }

    // Se guarda como texto JSON (no como array serializado de PHP).
    update_user_meta( get_current_user_id(), ATRPOKER_TRAINER_META, wp_slash( $json ) );

    return new WP_REST_Response( [ 'ok' => true ], 200 );
}
