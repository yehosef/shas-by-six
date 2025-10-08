<?php


/** @var Router $router */

/*
|--------------------------------------------------------------------------
| Application Routes
|--------------------------------------------------------------------------
|
| Here is where you can register all of the routes for an application.
| It is a breeze. Simply tell Lumen the URIs it should respond to
| and give it the Closure to call when that URI is requested.
|
*/

use Laravel\Lumen\Routing\Router;

$router->get('/', function () use ($router) {
    return $router->app->version();
});

$router->get('tractates', function () use ($router) {
    $results = DB2::get_all_tractates();

    $return = [];
    foreach ($results as $result) {
        $result = collect($result)->toArray();
        $seder = $result['seder'];
        if (empty($return[$seder])) $return[$seder] = [];

        unset($result['seder']);
        $return[$seder][] = $result;

    }
    /**
     * currently in the form - one row per tractate with tractate name to group
     * restructure this to be of the form seder->tractate
     */

    return $return;
});


// get all the amudim for this tractate
$router->get('tractate/{tractate}', function ($tractate) use ($router) {

    $tractate_results = DB2::get_tractate($tractate);
    $amud_count = $tractate_results['amud_count'];

    $tractate_data = [];
    $amudim = [];
    for ($i = 2; $i <= $amud_count + 1; $i++) {
        $amud_data = [
            'amud' => $i,
            'daf' => DB2::convert_amud2daf($i)
        ];
        $amudim[] = $amud_data;
    }
    $tractate_data['amudim'] = $amudim;
    $tractate_data['next'] = DB2::get_next_tractate($tractate)['tractate'];
    $tractate_data['prev'] = DB2::get_prev_tractate($tractate)['tractate'];

    $sections = DB2::get_sections($tractate);
    //todo - fill in the sections info into the all_amud


    return $tractate_data;
});




// get all the text and sections for this amud
$router->get('amud/{id}', function ($id) use ($router) {

    //todo - check that tractate and daf are valid

    list($tractate, $daf) = explode('-', $id);
    $amud = DB2::convert_daf2amud($daf);

    $text = DB2::get_text($tractate, $amud,['gemara']);

    $text['next'] = DB2::get_next_amud($tractate, $amud);
    $text['prev'] = DB2::get_prev_amud($tractate, $amud);

    return $text;
});


// get all the text and sections for this amud
$router->get('line/{id}', function ($id) use ($router) {

    //todo - check that tractate and daf are valid

    list($tractate, $daf) = explode('-', $id);
    $amud = DB2::convert_daf2amud($daf);

    $text = DB2::get_text($tractate, $amud,['gemara']);


    $text['next'] = DB2::get_next_amud($tractate, $amud);
    $text['prev'] = DB2::get_prev_amud($tractate, $amud);

    return $text;
});


$router->get('commentary/{id}', function ($id) use ($router) {

    //todo - check that tractate and daf are valid

    list($tractate, $daf) = explode('-', $id);
    $amud = DB2::convert_daf2amud($daf);

    $text = DB2::get_text($tractate, $amud,['rashi','tosafot']);

    $text['next'] = DB2::get_next_amud($tractate, $amud);
    $text['prev'] = DB2::get_prev_amud($tractate, $amud);

    return $text;
});



$router->get('sections/{id}', function($id) use ($router) {
    // $id will be amud reference - Berakhot.2a

    $row_data = [
      'page_title'=>'Beri2B2',
      'page_desc'=>'deep into brachos',
      'amud_ref'=>$id,

      '1_title'=>'Maimasai',
      '1_desc'=>'first section',
      '1_start'=>1,
      '1_end'=>3,

      '2_title'=>'Ad Matai',
      '2_desc'=>'this is second section',
      '2_start'=>4,
      '2_end'=>5,

      '3_title'=>'no 3',
      '3_desc'=>'plants',
      '3_start'=>6,
      '3_end'=>7,

      '4_title'=>'No 4',
      '4_desc'=>'the moon and sun',
      '4_start'=>8,
      '4_end'=>10,

      '5_title'=>'No 5',
      '5_desc'=>'fish and birds',
      '5_start'=>11,
      '5_end'=>12,

      '6_title'=>'no 6',
      '6_desc'=>'animals and man',
      '6_start'=>13,
      '6_end'=>13,

    ];
    $keys = ['title','desc','start','end'];
    $range_info=[
        'title'=>$row_data['page_title'],
        'desc'=>$row_data['page_desc'],
        'current_amud'=>$row_data['amud_ref']
    ];

    for ($i=1; $i<=6;$i++)
    {
         $section_data = [];
        foreach ($keys as $key) {
            $combkey = $i.'_'.$key;
            $section_data[$key] = $row_data[$combkey];
        }

        $range_info[$i] = $section_data;

    }

    return $range_info;

});

$router->post('sections/{id}', function($id) use ($router) {

    print_r($_POST);

    // save
    print('hi there');




});


