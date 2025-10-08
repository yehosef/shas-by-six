<?php
$base_dir = "/Volumes/code/work/shasbysix";
$save_dir = $base_dir.'/project/data';
$sefaria_books = "/Sefaria-Export/cltk-full/Talmud/Bavli";

$gemara_pattern = "/Seder*/*/Hebrew/merged.json";
$g_glob = glob($base_dir . $sefaria_books . $gemara_pattern);


$counts = [];
foreach ($g_glob as $filename) {
    list($text_type, $tractate_name) = tractate_info($filename);
    $string = file_get_contents($filename);
    $json_a = json_decode($string, true);
    $count = max(array_keys($json_a['text']));
    $counts[$tractate_name] = $count;
//    echo "{$count} : {$tractate_name}\n";
    //todo - put this back in the sql?

}
echo json_encode($counts);



function tractate_info($filename)
{
    $path = explode('/', $filename);
    $offset = count($path) - 3;
    $tractate_path = $path[$offset];
    if (strpos($tractate_path, ' on ')) {
        list($type_str, $tractate) = explode(' on ', $tractate_path);
        $type = '-'.$type_str;

    } else {
        $type = '';
        $tractate = $tractate_path;
    }
    return [$type, $tractate];

}

