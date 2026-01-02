<?php 
require "../auth_check.php";
require "../config.php";


$q = $conn->query("SELECT id, user_name, name, access_level, governorate_access FROM users WHERE is_deleted = 0 ORDER BY id DESC");

$users = [];

while ($row = $q->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode([
    "success" => true,
    "data" => $users
]);
?>
