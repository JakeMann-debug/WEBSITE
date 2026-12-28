<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(
        Request $request,
         Closure $next,
        ...$roles
        ): Response
    {
        $user = $request->user();

        if(!$user){
            return response()->json([
                'message'=>'Unauthenticated'
            ], 401);
        }

        if(!in_array($user->roles, $roles)) {
            return response()->json([
                'message' => 'You do not have permission'
            ], 403);
        }

        return $next($request);
    }
}
